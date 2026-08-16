import mongoose from 'mongoose';

const submissionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    problemId: { type: mongoose.Schema.Types.ObjectId, ref: 'Problem', required: true },
    language: { type: String, required: true },
    code: { type: String, required: true },
    verdict: {
      type: String,
      enum: ['Accepted', 'Wrong Answer', 'Time Limit Exceeded', 'Runtime Error', 'Compile Error'],
      required: true,
    },
    failedTestCase: { type: Object, default: null },
    aiAnalysis: { type: String, default: null },
    runtimeMs: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.models.Submission || mongoose.model('Submission', submissionSchema);
