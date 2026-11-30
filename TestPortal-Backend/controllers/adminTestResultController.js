const mongoose = require("mongoose");
const Test = require("../models/Test");
const TestResult = require("../models/TestResult");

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

    const { answers = [], test, ...summary } = result;
    const answersByIndex = new Map(answers.map((answer) => [answer.questionIndex, answer]));
    const hasSnapshot = answers.length === result.totalQuestions && answers.every((answer) => answer.options);
    const linkedTest = !hasSnapshot && test
      ? await Test.findById(test).select("questions updatedAt").lean()
      : null;
    const questions = Array.from({ length: result.totalQuestions }, (_, index) => {
      const answer = answersByIndex.get(index);
      const question = answer?.options ? answer : linkedTest?.questions[index];

      return {
        questionIndex: index,
        questionText: question?.questionText ?? null,
        options: question?.options ?? [],
        correctAnswer: question?.correctAnswer ?? null,
        userAnswer: answer?.userAnswer ?? null,
        isCorrect: answer?.isCorrect ?? null,
      };
    });

    res.json({
      success: true,
      result: {
        ...summary,
        questions,
        questionSource: hasSnapshot ? "snapshot" : linkedTest ? "current" : "unavailable",
        testUpdatedAfterSubmission: Boolean(linkedTest?.updatedAt > result.createdAt),
      },
    });
  } catch (error) {
    console.error("Get test result error:", error);
    res.status(500).json({ success: false, message: "Unable to load this test attempt." });
  }
};

module.exports = { listTestResults, getTestResult };
