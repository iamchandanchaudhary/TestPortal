const express = require("express");
const { requestSignupOtp, register, login } = require("../controllers/authController");

const router = express.Router();

router.post("/register/request-otp", requestSignupOtp);
router.post("/register", register);

// POST /api/auth/login
router.post("/login", login);

module.exports = router;
