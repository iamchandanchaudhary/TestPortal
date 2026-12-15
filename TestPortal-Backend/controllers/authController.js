const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { EmailOtpError, issueEmailOtp, isEmailOtpSubmission, verifyEmailOtp } = require("../utils/emailOtp");

const otpPurpose = "signup-otp";

const normalizeEmail = (value) =>
  typeof value === "string" ? value.trim().toLowerCase() : "";

const isValidEmail = (email) =>
  email.length <= 254 && /^[^\s@<>,;]+@[^\s@<>,;.]+(?:\.[^\s@<>,;.]+)+$/.test(email);

// Generate JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

const requestSignupOtp = async (req, res) => {
  const email = normalizeEmail(req.body?.email);
  if (!isValidEmail(email)) {
    return res.status(400).json({ message: "Enter a valid email address." });
  }

  try {
    if (await User.exists({ email })) {
      return res.status(400).json({ message: "User already exists" });
    }

    const challenge = await issueEmailOtp({
      purpose: otpPurpose,
      email,
      action: "signup",
      expiresInMinutes: 10,
    });
    return res.json(challenge);
  } catch (error) {
    if (error instanceof EmailOtpError) {
      return res.status(error.status).json({ message: error.message });
    }
    console.error("Signup verification request failed:", error.name);
    return res.status(500).json({ message: "Could not request a verification code. Please try again." });
  }
};

const register = async (req, res) => {
  try {
    const { name, email: rawEmail, password, challengeId, otp } = req.body ?? {};
    const email = normalizeEmail(rawEmail);

    if (typeof name !== "string" || !name.trim() || !isValidEmail(email) ||
        typeof password !== "string" || password.length < 6) {
      return res.status(400).json({ message: "Enter your name, a valid email, and a password of at least 6 characters." });
    }

    if (!isEmailOtpSubmission(challengeId, otp)) {
      return res.status(400).json({ message: "Enter your four-digit verification code." });
    }

    if (await User.exists({ email })) {
      return res.status(400).json({ message: "User already exists" });
    }

    const verification = await verifyEmailOtp({ purpose: otpPurpose, email, challengeId, otp });
    if (verification !== "verified") {
      const message = verification === "incorrect"
        ? "Incorrect verification code. Please try again."
        : "This verification code can no longer be used. Request a new code.";
      return res.status(400).json({ message });
    }

    const user = await User.create({ name, email, password });

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      token: generateToken(user._id),
    });
  } catch (error) {
    if (error instanceof EmailOtpError) {
      return res.status(error.status).json({ message: error.message });
    }
    if (error.code === 11000) {
      return res.status(400).json({ message: "User already exists" });
    }
    console.error("Signup failed:", error.name);
    res.status(500).json({ message: "Could not finish signup. Request a new code and try again." });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      token: generateToken(user._id),
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

module.exports = { requestSignupOtp, register, login };
