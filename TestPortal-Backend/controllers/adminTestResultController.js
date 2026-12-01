const mongoose = require("mongoose");
const Test = require("../models/Test");
const TestResult = require("../models/TestResult");
const { canUseQuizQuestions, getAttemptQuestions, hasQuestionDetails } = require("../utils/attemptQuestions");

const summaryFields = "user testName subject totalQuestions correct wrong unanswered score timeTaken createdAt";

const listTestResults = async (req, res) => {
  try {
    const results = await TestResult.find()
      .select(summaryFields)
      .sort({ createdAt: -1, _id: -1 })
      .populate("user", "name email")
      .lean();

    res.json({ success: true, results });
  } catch (error) {
    console.error("List test results error:", error);
    res.status(500).json({ success: false, message: "Unable to load test results." });
  }
};

const getTestResult = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isObjectIdOrHexString(id)) {
    return res.status(404).json({ success: false, message: "Test attempt not found." });
  }

  try {
    const result = await TestResult.findById(id)
      .select(`${summaryFields} test answers`)
      .populate("user", "name email")
      .lean();

    if (!result) {
      return res.status(404).json({ success: false, message: "Test attempt not found." });
    }

    const { answers, test, ...summary } = result;
    const savedQuestions = getAttemptQuestions(result);
    const hasSnapshot = savedQuestions.every(hasQuestionDetails);
    const linkedTest = test
      ? await Test.findById(test).select(hasSnapshot ? "_id" : "questions updatedAt").lean()
      : null;
    const review = canUseQuizQuestions(result, linkedTest)
      ? getAttemptQuestions(result, linkedTest)
      : savedQuestions;
    const questions = review.map((answer) => ({
      questionIndex: answer.questionIndex,
      questionText: answer.questionText ?? null,
      options: answer.options ?? [],
      correctAnswer: answer.correctAnswer ?? null,
      userAnswer: answer.userAnswer ?? null,
      isCorrect: answer.isCorrect ?? null,
    }));

    res.json({
      success: true,
      result: {
        ...summary,
        testDeleted: Boolean(test && !linkedTest),
        questions,
        questionSource: hasSnapshot ? "snapshot" : review.every(hasQuestionDetails) ? "original" : "unavailable",
      },
    });
  } catch (error) {
    console.error("Get test result error:", error);
    res.status(500).json({ success: false, message: "Unable to load this test attempt." });
  }
};

module.exports = { listTestResults, getTestResult };
