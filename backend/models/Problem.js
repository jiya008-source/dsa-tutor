import mongoose from 'mongoose';

const testCaseSchema = new mongoose.Schema(
  {
    input: { type: String, required: true },
    expectedOutput: { type: String, default: '' },
    isHidden: { type: Boolean, default: false },
  },
  { _id: false }
);

const problemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], required: true },
    tags: [{ type: String }],
    statement: { type: String, required: true },
    constraints: { type: String },
    testCases: [testCaseSchema],
    timeLimitMs: { type: Number, default: 2000 },
  },
  { timestamps: true }
);

export default mongoose.models.Problem || mongoose.model('Problem', problemSchema);
