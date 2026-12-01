const mongoose = require("mongoose");

const testResultSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    test: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Test",
      required: true,
    },
    testName: {
      type: String,
      required: true,
    },
    subject: {
      type: String,
      default: "Unknown",
    },
    totalQuestions: {
      type: Number,
      required: true,
    },
    correct: {
      type: Number,
      required: true,
    },
    wrong: {
      type: Number,
      required: true,
    },
    unanswered: {
      type: Number,
      required: true,
    },
    score: {
      type: Number,
      required: true,
    },
    timeTaken: {
      type: Number,
      required: true,
    },
    answers: [
      {
        questionIndex: Number,
        userAnswer: Number,
        isCorrect: Boolean,
        questionText: String,
        options: { type: [String], default: undefined },
        correctAnswer: Number,
      },
    ],
  },
  { timestamps: true }
);

testResultSchema.index({ createdAt: -1, _id: -1 });
testResultSchema.index({ user: 1, test: 1 });
testResultSchema.index({ test: 1, createdAt: 1 });

module.exports = mongoose.model("TestResult", testResultSchema);
