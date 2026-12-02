const { isObjectIdOrHexString } = require("mongoose");
const Test = require("../models/Test");
const TestResult = require("../models/TestResult");
const Subject = require("../models/Subject");
const User = require("../models/User");
const { preserveAttemptQuestions } = require("../utils/attemptQuestions");

const findSubject = (name) =>
  typeof name === "string" && name.trim()
    ? Subject.findByName(name).select("name")
    : null;

function requestedAssignment({ assignedStudents, assignedStudent }) {
  if (assignedStudents !== undefined) return assignedStudents;
  return assignedStudent == null ? assignedStudent : [assignedStudent];
}

async function validateStudentAssignment(value, previousStudents = []) {
  if (value === null) return { students: null };
  if (!Array.isArray(value) || !value.length || !value.every((id) => typeof id === "string" && isObjectIdOrHexString(id))) {
    return { error: "Select at least one registered student." };
  }

  const students = [...new Set(value.map((id) => id.toLowerCase()))];
  const previousIds = new Set(previousStudents.map(String));
  const newStudents = students.filter((id) => !previousIds.has(id));
  if (newStudents.length && await User.countDocuments({ _id: { $in: newStudents } }) !== newStudents.length) {
    return { error: "One or more selected students are no longer registered." };
  }
  return { students };
}

const unrestrictedTest = { assignedStudents: null, assignedStudent: null };
const studentVisibility = (user) => user
  ? { $or: [unrestrictedTest, { assignedStudents: user._id }, { assignedStudents: null, assignedStudent: user._id }] }
  : unrestrictedTest;

const findStudentTest = (id, user) => isObjectIdOrHexString(id)
  ? Test.findOne({ _id: id, ...studentVisibility(user) })
  : null;

const createTest = async (req, res) => {
  try {
    const { name, subject, duration, numberOfQuestions, questions } = req.body;

    if (!name || !subject || !duration || !numberOfQuestions || !questions) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    if (questions.length !== numberOfQuestions) {
      return res.status(400).json({
        success: false,
        message: `Expected ${numberOfQuestions} questions but received ${questions.length}`,
      });
    }

    const savedSubject = await findSubject(subject);
    if (!savedSubject) {
      return res.status(400).json({ success: false, message: "Select a saved subject." });
    }

    const assignment = await validateStudentAssignment(requestedAssignment(req.body) ?? null);
    if (assignment.error) {
      return res.status(400).json({ success: false, message: assignment.error });
    }

    const test = new Test({
      name,
      subject: savedSubject.name,
      duration,
      numberOfQuestions,
      questions,
      assignedStudents: assignment.students,
    });

    await test.save();

    res.status(201).json({
      success: true,
      message: "Test created successfully",
      test,
    });
  } catch (error) {
    console.error("Create test error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
};

const getAllTests = async (req, res) => {
  try {
    const tests = await Test.find().select("-questions").sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: tests.length,
      tests,
    });
  } catch (error) {
    console.error("Get all tests error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const getTestById = async (req, res) => {
  try {
    const { id } = req.params;

    const test = await Test.findById(id);

    if (!test) {
      return res.status(404).json({
        success: false,
        message: "Test not found",
      });
    }

    res.status(200).json({
      success: true,
      test,
    });
  } catch (error) {
    console.error("Get test by id error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const updateTest = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, subject, duration, questions, isActive } = req.body;

    const test = await Test.findById(id);

    if (!test) {
      return res.status(404).json({
        success: false,
        message: "Test not found",
      });
    }

    if (questions !== undefined && (!Array.isArray(questions) || questions.length === 0)) {
      return res.status(400).json({ success: false, message: "A test must have at least one question." });
    }

    // Save recoverable legacy attempts before changing the quiz or its timestamp.
    await preserveAttemptQuestions(test);

    if (subject !== undefined && subject !== test.subject) {
      const savedSubject = await findSubject(subject);
      if (!savedSubject) {
        return res.status(400).json({ success: false, message: "Select a saved subject." });
      }
      test.subject = savedSubject.name;
    }

    if (name) test.name = name;
    if (duration) test.duration = duration;
    if (questions !== undefined) {
      test.questions = questions;
      test.numberOfQuestions = questions.length;
    }
    if (typeof isActive === "boolean") test.isActive = isActive;

    const assignmentValue = requestedAssignment(req.body);
    if (assignmentValue !== undefined) {
      const previousStudents = test.assignedStudents ?? (test.assignedStudent ? [test.assignedStudent] : []);
      const assignment = await validateStudentAssignment(assignmentValue, previousStudents);
      if (assignment.error) {
        return res.status(400).json({ success: false, message: assignment.error });
      }
      test.assignedStudents = assignment.students;
      test.assignedStudent = undefined;
    }

    await test.save();

    res.status(200).json({
      success: true,
      message: "Test updated successfully",
      test,
    });
  } catch (error) {
    console.error("Update test error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
};

const deleteTest = async (req, res) => {
  try {
    const { id } = req.params;

    const test = await Test.findById(id);

    if (!test) {
      return res.status(404).json({
        success: false,
        message: "Test not found",
      });
    }

    await preserveAttemptQuestions(test);
    await test.deleteOne();

    res.status(200).json({
      success: true,
      message: "Test deleted successfully",
    });
  } catch (error) {
    console.error("Delete test error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const getActiveTests = async (req, res) => {
  try {
    const tests = await Test.find({ isActive: true, ...studentVisibility(req.user) })
      .select("-questions -assignedStudent -assignedStudents")
      .sort({ createdAt: -1 })
      .lean();

    const attemptedTestIds = req.user && tests.length
      ? await TestResult.distinct("test", {
          user: req.user._id,
          test: { $in: tests.map((test) => test._id) },
        })
      : [];
    const attemptedTests = new Set(attemptedTestIds.map(String));

    res.status(200).json({
      success: true,
      count: tests.length,
      tests: tests.map((test) => ({
        ...test,
        attempted: attemptedTests.has(String(test._id)),
      })),
    });
  } catch (error) {
    console.error("Get active tests error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const getTestForAttempt = async (req, res) => {
  try {
    const { id } = req.params;

    const test = await findStudentTest(id, req.user);

    if (!test) {
      return res.status(404).json({
        success: false,
        message: "Test not found",
      });
    }

    if (!test.isActive) {
      return res.status(400).json({
        success: false,
        message: "This test is not available",
      });
    }

    const testData = {
      _id: test._id,
      name: test.name,
      duration: test.duration,
      numberOfQuestions: test.numberOfQuestions,
      questions: test.questions.map((q, index) => ({
        id: index + 1,
        question: q.questionText,
        options: q.options,
      })),
    };

    res.status(200).json({
      success: true,
      test: testData,
    });
  } catch (error) {
    console.error("Get test for attempt error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const submitTest = async (req, res) => {
  try {
    const { id } = req.params;
    const { answers, timeTaken } = req.body;

    const test = await findStudentTest(id, req.user);

    if (!test) {
      return res.status(404).json({
        success: false,
        message: "Test not found",
      });
    }

    if (Array.isArray(answers) && answers.length > test.questions.length) {
      return res.status(409).json({
        success: false,
        message: "This test changed during your attempt. Open the test again to load the current questions.",
      });
    }

    let correct = 0;
    let wrong = 0;
    let unanswered = 0;

    const questionResults = test.questions.map((q, index) => {
      const userAnswer = answers[index];
      const isCorrect = userAnswer === q.correctAnswer;

      if (userAnswer === null || userAnswer === undefined) {
        unanswered++;
      } else if (isCorrect) {
        correct++;
      } else {
        wrong++;
      }

      return {
        id: index + 1,
        question: q.questionText,
        options: q.options,
        correctAnswer: q.correctAnswer,
        userAnswer: userAnswer !== null && userAnswer !== undefined ? userAnswer : null,
        isCorrect: userAnswer !== null && userAnswer !== undefined ? isCorrect : null,
      };
    });

    const totalQuestions = test.questions.length;
    const score = Math.round((correct / totalQuestions) * 100);

    // Save result to database if user is authenticated
    if (req.user) {
      const testResult = new TestResult({
        user: req.user._id,
        test: test._id,
        testName: test.name,
        subject: test.subject,
        totalQuestions,
        correct,
        wrong,
        unanswered,
        score,
        timeTaken,
        answers: questionResults.map((question, index) => ({
          questionIndex: index,
          questionText: question.question,
          options: question.options,
          correctAnswer: question.correctAnswer,
          userAnswer: question.userAnswer,
          isCorrect: question.isCorrect,
        })),
      });

      await testResult.save();
    }

    res.status(200).json({
      success: true,
      result: {
        testName: test.name,
        totalQuestions,
        correct,
        wrong,
        unanswered,
        score,
        timeTaken,
        questions: questionResults,
      },
    });
  } catch (error) {
    console.error("Submit test error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Get user's test results
const getUserTestResults = async (req, res) => {
  try {
    const results = await TestResult.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .select("-answers")
      .populate("test", "subject")
      .lean();

    const normalizedResults = results.map((result) => ({
      ...result,
      subject: result.subject || result.test?.subject || "Unknown",
    }));

    res.status(200).json({
      success: true,
      count: normalizedResults.length,
      results: normalizedResults,
    });
  } catch (error) {
    console.error("Get user test results error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Get user's test statistics for reports
const getUserTestStats = async (req, res) => {
  try {
    const results = await TestResult.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .select("-answers")
      .populate("test", "subject");

    if (results.length === 0) {
      return res.status(200).json({
        success: true,
        stats: {
          totalTests: 0,
          avgScore: 0,
          totalCorrect: 0,
          totalWrong: 0,
          totalUnanswered: 0,
          performanceTrend: [],
          recentTests: [],
          subjectPerformance: [],
        },
      });
    }

    const totalTests = results.length;
    const avgScore = Math.round(
      results.reduce((sum, r) => sum + r.score, 0) / totalTests
    );
    const totalCorrect = results.reduce((sum, r) => sum + r.correct, 0);
    const totalWrong = results.reduce((sum, r) => sum + r.wrong, 0);
    const totalUnanswered = results.reduce((sum, r) => sum + r.unanswered, 0);

    // Performance trend (last 10 tests)
    const performanceTrend = results.slice(0, 10).reverse().map((r, idx) => ({
      test: `Test ${idx + 1}`,
      testName: r.testName,
      score: r.score,
      date: r.createdAt,
    }));

    // Recent tests (last 5)
    const recentTests = results.slice(0, 5).map((r) => ({
      id: r._id,
      testName: r.testName,
      score: r.score,
      totalQuestions: r.totalQuestions,
      correct: r.correct,
      date: r.createdAt,
    }));

    // Subject-wise performance (average score per subject)
    const subjectStatsMap = results.reduce((acc, r) => {
      const subjectName = r.subject || r.test?.subject || "Unknown";

      if (!acc[subjectName]) {
        acc[subjectName] = { totalScore: 0, testsTaken: 0 };
      }

      acc[subjectName].totalScore += r.score;
      acc[subjectName].testsTaken += 1;

      return acc;
    }, Object.create(null));

    const subjectPerformance = Object.entries(subjectStatsMap)
      .map(([subject, data]) => ({
        subject,
        avgScore: Math.round(data.totalScore / data.testsTaken),
        testsTaken: data.testsTaken,
      }))
      .sort((a, b) => b.avgScore - a.avgScore);

    res.status(200).json({
      success: true,
      stats: {
        totalTests,
        avgScore,
        totalCorrect,
        totalWrong,
        totalUnanswered,
        performanceTrend,
        recentTests,
        subjectPerformance,
      },
    });
  } catch (error) {
    console.error("Get user test stats error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

module.exports = {
  createTest,
  getAllTests,
  getTestById,
  updateTest,
  deleteTest,
  getActiveTests,
  getTestForAttempt,
  submitTest,
  getUserTestResults,
  getUserTestStats,
};
