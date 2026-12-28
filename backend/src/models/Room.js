const mongoose = require('mongoose');
const { VALID_LANGUAGES, LANGUAGES } = require('../utils/languages');

const snapshotSchema = new mongoose.Schema(
  {
    label: {
      type: String,
      trim: true,
      default: 'Saved Snapshot',
      maxlength: 100,
    },
    language: {
      type: String,
      enum: VALID_LANGUAGES,
      required: true,
    },
    code: {
      type: String,
      default: '',
    },
    notes: {
      type: String,
      default: '',
    },
    savedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    savedByName: {
      type: String,
      default: 'Anonymous',
    },
    savedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const participantSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: false,
    },
    name: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ['interviewer', 'candidate'],
      default: 'candidate',
    },
    email: {
      type: String,
      default: '',
    },
    avatarColor: {
      type: String,
      default: '#22d3ee',
    },
    joinedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const executionLogSchema = new mongoose.Schema(
  {
    language: { type: String, default: '' },
    stdin: { type: String, default: '' },
    stdout: { type: String, default: '' },
    stderr: { type: String, default: '' },
    status: { type: String, default: '' },
    time: { type: String, default: '' },
    executedBy: { type: String, default: 'Guest' },
    executedAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const messageSchema = new mongoose.Schema(
  {
    senderId: { type: String, default: '' },
    senderName: { type: String, default: 'Guest' },
    senderColor: { type: String, default: '#22d3ee' },
    text: { type: String, required: true, trim: true, maxlength: 1000 },
    sentAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const roomSchema = new mongoose.Schema(
  {
    roomId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    title: {
      type: String,
      trim: true,
      default: 'Technical Interview Session',
      maxlength: 120,
    },
    host: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    participants: [participantSchema],
    language: {
      type: String,
      enum: VALID_LANGUAGES,
      default: 'javascript',
    },
    code: {
      type: String,
      default: LANGUAGES.javascript.starterCode,
    },
    stdin: {
      type: String,
      default: '',
    },
    notes: {
      type: String,
      default: `## Problem Statement
Given an array of integers \`nums\` and an integer \`target\`, return indices of the two numbers such that they add up to \`target\`.

### Example
- Input: \`nums = [2, 7, 11, 15], target = 9\`
- Output: \`[0, 1]\`

### Discussion Notes
- Clarify edge cases (duplicates, negative numbers, empty array).
- Target complexity: O(n) time, O(n) space.
`,
    },
    timer: {
      durationSeconds: { type: Number, default: 2700 }, // 45 mins default
      remainingSeconds: { type: Number, default: 2700 },
      isRunning: { type: Boolean, default: false },
      startedAt: { type: Date, default: null },
      endsAt: { type: Date, default: null },
    },
    status: {
      type: String,
      enum: ['waiting', 'active', 'ended'],
      default: 'active',
    },
    endedAt: { type: Date, default: null },
    executions: [executionLogSchema],
    lastOutput: {
      stdout: { type: String, default: '' },
      stderr: { type: String, default: '' },
      compileOutput: { type: String, default: '' },
      status: { type: String, default: '' },
      statusId: { type: Number, default: null },
      time: { type: String, default: '' },
      memory: { type: Number, default: null },
      runBy: { type: String, default: '' },
      runAt: { type: Date, default: null },
    },
    snapshots: [snapshotSchema],
    messages: [messageSchema],
    scorecard: {
      problemSolving: { type: Number, default: 0, min: 0, max: 5 },
      codeQuality: { type: Number, default: 0, min: 0, max: 5 },
      communication: { type: Number, default: 0, min: 0, max: 5 },
      complexity: { type: Number, default: 0, min: 0, max: 5 },
      recommendation: {
        type: String,
        enum: ['pending', 'strong-hire', 'hire', 'hold', 'no-hire'],
        default: 'pending',
      },
      summary: { type: String, default: '' },
      updatedBy: { type: String, default: '' },
      updatedAt: { type: Date, default: null },
    },
    lastActivityAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Room', roomSchema);
