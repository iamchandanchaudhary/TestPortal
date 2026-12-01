const express = require("express");
const router = express.Router();
const {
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
} = require("../controllers/testController");
const { listSubjects } = require("../controllers/subjectController");
const adminAuth = require("../middleware/adminAuth");
const { userAuth, optionalUserAuth } = require("../middleware/userAuth");

// Admin routes (protected)
router.post("/create", adminAuth, createTest);
router.get("/all", adminAuth, getAllTests);
router.get("/:id", adminAuth, getTestById);
router.put("/:id", adminAuth, updateTest);
router.delete("/:id", adminAuth, deleteTest);

// User routes (protected)
router.get("/user/subjects", userAuth, listSubjects);
router.get("/user/results", userAuth, getUserTestResults);
router.get("/user/stats", userAuth, getUserTestStats);

// Public routes (for users/frontend)
router.get("/public/subjects", listSubjects);
const privateTestResponse = (req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
};
router.get("/public/active", privateTestResponse, optionalUserAuth, getActiveTests);
router.get("/public/:id", privateTestResponse, optionalUserAuth, getTestForAttempt);
router.post("/public/:id/submit", privateTestResponse, optionalUserAuth, submitTest);

module.exports = router;
