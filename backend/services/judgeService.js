import { spawn } from 'child_process';
import fs from 'fs/promises';
import path from 'path';
import os from 'os';

// Each language maps to a minimal Docker image and how to run it.
// compile:true means a separate compile step runs before execution.
const LANGUAGE_CONFIG = {
  python: {
    image: 'python:3.11-alpine',
    ext: 'py',
    runCmd: (file) => ['python3', file],
  },
  javascript: {
    image: 'node:20-alpine',
    ext: 'js',
    runCmd: (file) => ['node', file],
  },
  cpp: {
    image: 'gcc:13-bookworm',
    ext: 'cpp',
    compile: true,
    compileCmd: (file) => ['g++', '-O2', '-o', 'solution', file],
    runCmd: () => ['./solution'],
  },
};

const TIME_LIMIT_MS = Number(process.env.JUDGE_TIME_LIMIT_MS) || 5000;
const MEMORY_LIMIT = process.env.JUDGE_MEMORY_LIMIT || '256m';

/**
 * Runs untrusted user code against a single input string inside an
 * isolated, resource-capped, network-disabled Docker container.
 *
 * Returns one of: success | compile_error | runtime_error | time_limit_exceeded
 */
export async function runInSandbox({ language, code, stdin = '' }) {
  const config = LANGUAGE_CONFIG[language];
  if (!config) throw new Error(`Unsupported language: ${language}`);

  const workDir = await fs.mkdtemp(path.join(os.tmpdir(), 'judge-'));
  const filename = `solution.${config.ext}`;

  try {
    await fs.writeFile(path.join(workDir, filename), code);

    if (config.compile) {
      const compileResult = await runDocker({
        image: config.image,
        workDir,
        cmd: config.compileCmd(filename),
        timeoutMs: 10000, // compilation gets a longer budget than execution
      });
      if (compileResult.exitCode !== 0) {
        return { status: 'compile_error', stderr: compileResult.stderr };
      }
    }

    const result = await runDocker({
      image: config.image,
      workDir,
      cmd: config.runCmd(filename),
      stdin,
      timeoutMs: TIME_LIMIT_MS,
    });

    if (result.timedOut) return { status: 'time_limit_exceeded' };
    if (result.exitCode !== 0) return { status: 'runtime_error', stderr: result.stderr };

    return { status: 'success', stdout: result.stdout };
  } finally {
    // Always clean up the temp dir, even if the container crashed.
    await fs.rm(workDir, { recursive: true, force: true });
  }
}

function runDocker({ image, workDir, cmd, stdin = '', timeoutMs }) {
  return new Promise((resolve) => {
    const args = [
      'run',
      '--rm', // remove container after exit, don't leak containers
      '-i', // keep stdin open so we can pipe test input in
      '--network',
      'none', // no internet access from inside untrusted code
      '--memory',
      MEMORY_LIMIT,
      '--cpus',
      '1',
      '--pids-limit',
      '64', // stop fork-bombs
      '-v',
      `${workDir}:/sandbox:rw`,
      '-w',
      '/sandbox',
      image,
      ...cmd,
    ];

    const proc = spawn('docker', args);
    let stdout = '';
    let stderr = '';
    let timedOut = false;

    const timer = setTimeout(() => {
      timedOut = true;
      proc.kill('SIGKILL');
    }, timeoutMs);

    proc.stdout.on('data', (chunk) => (stdout += chunk.toString()));
    proc.stderr.on('data', (chunk) => (stderr += chunk.toString()));

    if (stdin) proc.stdin.write(stdin);
    proc.stdin.end();

    proc.on('close', (exitCode) => {
      clearTimeout(timer);
      resolve({ stdout, stderr, exitCode, timedOut });
    });

    proc.on('error', (err) => {
      clearTimeout(timer);
      resolve({ stdout, stderr: err.message, exitCode: 1, timedOut: false });
    });
  });
}
