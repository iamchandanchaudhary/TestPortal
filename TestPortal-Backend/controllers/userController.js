const User = require("../models/User");
const TestResult = require("../models/TestResult");

const createStudent = async (req, res) => {
  const { name, email, password } = req.body ?? {};
  const studentName = typeof name === "string" ? name.trim() : "";
  const studentEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

  if (!studentName || !/^[^\s@]+@[^\s@]+$/.test(studentEmail)) {
    return res.status(400).json({ success: false, message: "Enter a name and a valid email address." });
  }
  if (typeof password !== "string" || password.length < 6) {
    return res.status(400).json({ success: false, message: "Use at least 6 characters for the password." });
  }
  if (Buffer.byteLength(password, "utf8") > 72) {
    return res.status(400).json({ success: false, message: "Use a shorter password. The maximum is 72 bytes." });
  }

  try {
    const { _id, phone, college, exam, year, createdAt } = await User.create({
      name: studentName,
      email: studentEmail,
      password,
    });
    res.status(201).json({
      success: true,
      student: { _id, name: studentName, email: studentEmail, phone, college, exam, year, createdAt },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: "A student with this email already exists." });
    }
    console.error("Create student error:", error.name);
    res.status(500).json({ success: false, message: "Unable to create the student." });
  }
};

const getStudentOptions = async (req, res) => {
  try {
    const students = await User.find().select("name email").sort({ name: 1, email: 1 }).lean();
    res.json({ success: true, students });
  } catch (error) {
    console.error("List student options error:", error);
    res.status(500).json({ success: false, message: "Unable to load registered students." });
  }
};

// Get all registered users (admin only)
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select("-password")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    console.error("Get all users error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Get user details by ID (admin only)
const getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    console.error("Get user by id error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Get user performance (test results) by user ID (admin only)
const getUserPerformance = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const results = await TestResult.find({ user: id })
      .select("testName totalQuestions correct wrong unanswered score timeTaken createdAt")
      .sort({ createdAt: -1 });

    // Calculate overall stats
    const totalTests = results.length;
    const avgScore = totalTests > 0
      ? Math.round(results.reduce((sum, r) => sum + r.score, 0) / totalTests)
      : 0;

    res.status(200).json({
      success: true,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
      },
      performance: {
        totalTests,
        avgScore,
        results: results.map((r) => ({
          id: r._id,
          testName: r.testName,
          score: r.score,
          totalQuestions: r.totalQuestions,
          correct: r.correct,
          wrong: r.wrong,
          unanswered: r.unanswered,
          timeTaken: r.timeTaken,
          date: r.createdAt,
        })),
      },
    });
  } catch (error) {
    console.error("Get user performance error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Delete user by ID (admin only)
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Delete user's test results as well
    await TestResult.deleteMany({ user: id });

    // Delete the user
    await User.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: "User and associated data deleted successfully",
    });
  } catch (error) {
    console.error("Delete user error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Get current user profile (authenticated user)
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    console.error("Get profile error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Update current user profile (authenticated user)
const updateProfile = async (req, res) => {
  try {
    const { name, phone, college, exam, year } = req.body;

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Update allowed fields only (email cannot be changed)
    if (name !== undefined) user.name = name;
    if (phone !== undefined) user.phone = phone;
    if (college !== undefined) user.college = college;
    if (exam !== undefined) user.exam = exam;
    if (year !== undefined) user.year = year;

    await user.save();

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        college: user.college,
        exam: user.exam,
        year: user.year,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.error("Update profile error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Get current user's test results (authenticated user)
const getMyResults = async (req, res) => {
  try {
    const results = await TestResult.find({ user: req.user._id })
      .select("testName totalQuestions correct wrong unanswered score timeTaken createdAt")
      .sort({ createdAt: -1 });

    const totalTests = results.length;
    const avgScore = totalTests > 0
      ? Math.round(results.reduce((sum, r) => sum + r.score, 0) / totalTests)
      : 0;

    res.status(200).json({
      success: true,
      stats: {
        totalTests,
        avgScore,
      },
      results: results.map((r) => ({
        id: r._id,
        testName: r.testName,
        score: r.score,
        totalQuestions: r.totalQuestions,
        correct: r.correct,
        wrong: r.wrong,
        unanswered: r.unanswered,
        timeTaken: r.timeTaken,
        date: r.createdAt,
      })),
    });
  } catch (error) {
    console.error("Get my results error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

module.exports = {
  createStudent,
  getStudentOptions,
  getAllUsers,
  getUserById,
  getUserPerformance,
  deleteUser,
  getProfile,
  updateProfile,
  getMyResults,
};
