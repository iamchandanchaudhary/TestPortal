const express = require("express");
const router = express.Router();
const { adminLogin, verifyAdminOtp, verifyAdmin } = require("../controllers/adminController");
const { getDashboard } = require("../controllers/adminDashboardController");
const { listContactMessages } = require("../controllers/contactMessageController");
const { listTestResults, getTestResult } = require("../controllers/adminTestResultController");
const { listSubjects, createSubject, updateSubject, deleteSubject } = require("../controllers/subjectController");
const adminAuth = require("../middleware/adminAuth");

router.post("/login", adminLogin);
router.post("/login/verify-otp", verifyAdminOtp);
router.get("/verify", adminAuth, verifyAdmin);
router.get("/dashboard", adminAuth, getDashboard);
router.get("/messages", adminAuth, listContactMessages);
router.get("/test-results", adminAuth, listTestResults);
router.get("/test-results/:id", adminAuth, getTestResult);
router.get("/subjects", adminAuth, listSubjects);
router.post("/subjects", adminAuth, createSubject);
router.put("/subjects/:id", adminAuth, updateSubject);
router.delete("/subjects/:id", adminAuth, deleteSubject);

module.exports = router;
