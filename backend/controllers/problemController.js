import Problem from '../models/Problem.js';

// Public list — hidden test cases and expected outputs are stripped so
// users can't just read the answer out of the API response.
export const listProblems = async (req, res) => {
  try {
    const problems = await Problem.find({}).select('title slug difficulty tags');
    res.json({ success: true, problems });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getProblem = async (req, res) => {
  try {
    const problem = await Problem.findOne({ slug: req.params.slug }).select(
  'title slug difficulty tags statement constraints timeLimitMs testCases'
);
    if (!problem) {
      return res.status(404).json({ success: false, message: 'Problem not found' });
    }

    // Only expose non-hidden sample test cases to the client.
    const visibleTestCases = problem.testCases.filter((tc) => !tc.isHidden);
    res.json({
      success: true,
      problem: { ...problem.toObject(), testCases: visibleTestCases },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Admin-only: seed/add problems. Wrap this route in an admin auth
// middleware (same pattern as authUser) before exposing it publicly.
export const createProblem = async (req, res) => {
  try {
    const problem = await Problem.create(req.body);
    res.json({ success: true, problem });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
