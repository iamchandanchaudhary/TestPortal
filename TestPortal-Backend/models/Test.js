const mongoose = require("mongoose");

const positiveInteger = {
  validator: (value) => Number.isSafeInteger(value) && value > 0,
  message: "{PATH} must be a positive whole number",
};

const questionSchema = new mongoose.Schema({
  questionText: {
    type: String,
    required: [true, "Question text is required"],
    trim: true,
  },
  options: {
    type: [String],
    required: [true, "Options are required"],
    validate: {
      validator: function (arr) {
        return arr.length === 4;
      },
      message: "Exactly 4 options are required",
    },
  },
  correctAnswer: {
    type: Number,
    required: [true, "Correct answer index is required"],
    min: 0,
    max: 3,
  },
});

const testSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Test name is required"],
      trim: true,
    },
    subject: {
      type: String,
      required: [true, "Subject is required"],
      trim: true,
    },
    duration: {
      type: Number,
      required: [true, "Duration is required"],
      validate: positiveInteger,
    },
    numberOfQuestions: {
      type: Number,
      required: [true, "Number of questions is required"],
      validate: positiveInteger,
    },
    questions: {
      type: [questionSchema],
      required: [true, "Questions are required"],
      validate: {
        validator: function (arr) {
          return arr.length === this.numberOfQuestions;
        },
        message: "Number of questions must match the specified count",
      },
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    assignedStudent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    assignedStudents: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
      default: undefined,
    },
    createdBy: {
      type: String,
      default: "admin",
    },
  },
  {
    timestamps: true,
  }
);

const Test = mongoose.model("Test", testSchema);

module.exports = Test;
