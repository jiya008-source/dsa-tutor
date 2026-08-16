import Problem from '../models/Problem.js';
import Submission from '../models/Submission.js';
import { runInSandbox } from '../services/judgeService.js';
import { analyzeFailure } from '../services/llmAnalysisService.js';

export const submitSolution = async (req, res) => {
  try {
    const { problemId, language, code } = req.body;
    const userId = req.user.id;

    if (!problemId || !language || !code) {
      return res.status(400).json({ success: false, message: 'Missing problemId, language, or code' });
    }

    const problem = await Problem.findById(problemId);
    if (!problem) {
      return res.status(404).json({ success: false, message: 'Problem not found' });
    }

    let verdict = 'Accepted';
    let failedTestCase = null;
    let runtimeMs = 0;

    // Run against every test case (visible + hidden), stop at first failure.
    for (const testCase of problem.testCases) {
      const start = Date.now();
      const result = await runInSandbox({ language, code, stdin: testCase.input });
      runtimeMs = Math.max(runtimeMs, Date.now() - start);

      if (result.status === 'compile_error') {
        verdict = 'Compile Error';
        failedTestCase = { stderr: result.stderr };
        break;
      }
      if (result.status === 'time_limit_exceeded') {
        verdict = 'Time Limit Exceeded';
        failedTestCase = { input: testCase.input };
        break;
      }
      if (result.status === 'runtime_error') {
        verdict = 'Runtime Error';
        failedTestCase = { input: testCase.input, stderr: result.stderr };
        break;
      }
      if (result.stdout.trim() !== testCase.expectedOutput.trim()) {
        verdict = 'Wrong Answer';
        failedTestCase = {
          input: testCase.input,
          expected: testCase.expectedOutput,
          got: result.stdout.trim(),
        };
        break;
      }
    }

    // Only call the LLM when there's something to diagnose — keeps cost
    // and latency down on the (hopefully common) Accepted path.
    let aiAnalysis = null;
    if (verdict !== 'Accepted') {
      aiAnalysis = await analyzeFailure({ problem, code, language, verdict, failedTestCase });
    }

    const submission = await Submission.create({
      userId,
      problemId,
      language,
      code,
      verdict,
      failedTestCase,
      aiAnalysis,
      runtimeMs,
    });

    res.json({ success: true, submission });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getSubmissionHistory = async (req, res) => {
  try {
    const submissions = await Submission.find({ userId: req.user.id })
      .populate('problemId', 'title difficulty')
      .sort({ createdAt: -1 });
    res.json({ success: true, submissions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
