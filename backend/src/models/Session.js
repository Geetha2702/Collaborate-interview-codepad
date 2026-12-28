const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema(
  {
    roomId: { type: String, required: true, index: true },
    title: { type: String, default: 'Technical Interview Session' },
    hostId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    language: { type: String, default: 'javascript' },
    finalCode: { type: String, default: '' },
    notes: { type: String, default: '' },
    participants: [
      {
        name: String,
        role: { type: String, default: 'candidate' },
        joinedAt: Date,
      },
    ],
    executions: [
      {
        language: String,
        stdin: String,
        stdout: String,
        stderr: String,
        status: String,
        time: String,
        executedBy: String,
        executedAt: Date,
      },
    ],
    feedback: {
      problemSolving: { type: Number, default: 0 },
      codeQuality: { type: Number, default: 0 },
      communication: { type: Number, default: 0 },
      complexity: { type: Number, default: 0 },
      recommendation: { type: String, default: 'pending' },
      summary: { type: String, default: '' },
    },
    endedAt: { type: Date, default: Date.now },
  },
  { timestamps: true, collection: 'sessions' }
);

module.exports = mongoose.model('Session', sessionSchema);
