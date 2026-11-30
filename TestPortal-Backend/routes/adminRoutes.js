const express = require("express");
const router = express.Router();
const { adminLogin, verifyAdmin } = require("../controllers/adminController");
const { listSubjects, createSubject, updateSubject, deleteSubject } = require("../controllers/subjectController");
const adminAuth = require("../middleware/adminAuth");

router.post("/login", adminLogin);
router.get("/verify", adminAuth, verifyAdmin);
router.get("/subjects", adminAuth, listSubjects);
router.post("/subjects", adminAuth, createSubject);
router.put("/subjects/:id", adminAuth, updateSubject);
router.delete("/subjects/:id", adminAuth, deleteSubject);

module.exports = router;
