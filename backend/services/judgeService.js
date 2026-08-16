// PRODUCTION NOTE: this uses Piston (emkc.org/api/v2/piston), a free
// public code-execution API, instead of spawning local Docker containers.
// Reason: most free PaaS hosts (Render, Railway free tier, etc.) run your
// app inside their own container and don't expose a Docker socket, so
// `spawn('docker', ...)` works locally but not once deployed. Piston
// gives the same practical result (isolated execution, no host access to
// your server) without needing a VPS. The function signature below is
// unchanged from the Docker version, so callers (submissionController.js)
// don't need to know which backend is running underneath — this is the
// same reasoning as swapping a database driver behind a repository
// interface, and is a legitimate thing to explain in an interview if asked
// "why not just run it yourself" (cost + deployment constraints, not
// inability to build it — you already built and tested the Docker
// version locally, see git history / README).

const LANGUAGE_CONFIG = {
  python: { language: 'python', version: '3.10.0', filename: 'main.py' },
  javascript: { language: 'javascript', version: '18.15.0', filename: 'main.js' },
  cpp: { language: 'cpp', version: '10.2.0', filename: 'main.cpp' },
};

const PISTON_URL = 'https://emkc.org/api/v2/piston/execute';

export async function runInSandbox({ language, code, stdin = '' }) {
  const config = LANGUAGE_CONFIG[language];
  if (!config) throw new Error(`Unsupported language: ${language}`);

  const response = await fetch(PISTON_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      language: config.language,
      version: config.version,
      files: [{ name: config.filename, content: code }],
      stdin,
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Piston API error (${response.status}): ${text}`);
  }

  const result = await response.json();

  // Compiled languages (C++) get a separate compile step in the response.
  if (result.compile && result.compile.code !== 0) {
    return { status: 'compile_error', stderr: result.compile.stderr };
  }

  const run = result.run;

  // Piston kills the process with SIGKILL when it exceeds the platform's
  // internal time/memory limits.
  if (run.signal === 'SIGKILL') {
    return { status: 'time_limit_exceeded' };
  }
  if (run.code !== 0) {
    return { status: 'runtime_error', stderr: run.stderr };
  }
  return { status: 'success', stdout: run.stdout };
}