const { createHmac, randomInt, randomUUID } = require("node:crypto");
const jwt = require("jsonwebtoken");
const SignupOtp = require("../models/SignupOtp");
const User = require("../models/User");
const sendSignupOtp = require("../utils/sendSignupOtp");

const otpExpiryMinutes = 10;
const resendCooldownMs = 60_000;
const sendWindowMs = 60 * 60_000;
const maxSendsPerWindow = 5;
const maxAttempts = 5;

const normalizeEmail = (value) =>
  typeof value === "string" ? value.trim().toLowerCase() : "";

const isValidEmail = (email) =>
  email.length <= 254 && /^[^\s@<>,;]+@[^\s@<>,;.]+(?:\.[^\s@<>,;.]+)+$/.test(email);

const hashSignupOtp = (challengeId, email, otp) =>
  createHmac("sha256", process.env.JWT_SECRET)
    .update(JSON.stringify(["signup-otp", challengeId, email, otp]))
    .digest("hex");

// Generate JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

const requestSignupOtp = async (req, res) => {
  const email = normalizeEmail(req.body?.email);
  if (!isValidEmail(email)) {
    return res.status(400).json({ message: "Enter a valid email address." });
  }

  if (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM || !process.env.JWT_SECRET) {
    return res.status(503).json({ message: "Email verification is temporarily unavailable." });
  }

  try {
    if (await User.exists({ email })) {
      return res.status(400).json({ message: "User already exists" });
    }

    const previous = await SignupOtp.findById(email).lean();
    const now = Date.now();
    if (previous?.nextSendAt > now) {
      const seconds = Math.ceil((previous.nextSendAt - now) / 1000);
      return res.status(429).json({ message: `Wait ${seconds} seconds before requesting a new code.` });
    }

    const withinSendWindow = previous?.sendWindowEndsAt > now;
    const sendCount = withinSendWindow ? previous.sendCount + 1 : 1;
    if (sendCount > maxSendsPerWindow) {
      const minutes = Math.ceil((previous.sendWindowEndsAt - now) / 60_000);
      return res.status(429).json({ message: `Too many codes requested. Try again in ${minutes} minute(s).` });
    }

    const sendWindowEndsAt = withinSendWindow ? previous.sendWindowEndsAt : new Date(now + sendWindowMs);
    const nextSendAt = new Date(now + resendCooldownMs);

    // Reserve this send before calling Resend so concurrent requests share the same limits.
    await SignupOtp.updateOne(
      { _id: email, nextSendAt: previous?.nextSendAt ?? { $exists: false } },
      { $set: { nextSendAt, sendWindowEndsAt, sendCount }, $max: { deleteAt: sendWindowEndsAt } },
      { upsert: true },
    );

    const challengeId = randomUUID();
    const otp = String(randomInt(10_000)).padStart(4, "0");
    const digest = hashSignupOtp(challengeId, email, otp);
    try {
      await sendSignupOtp(email, otp, otpExpiryMinutes);
    } catch (error) {
      console.error("Signup verification email failed:", error.message);
      return res.status(502).json({ message: "Could not send the verification code. Try again in a minute." });
    }

    const expiresAt = new Date(Date.now() + otpExpiryMinutes * 60_000);
    const result = await SignupOtp.updateOne(
      { _id: email, nextSendAt },
      {
        $set: { challengeId, digest, expiresAt, attemptsRemaining: maxAttempts },
        $max: { deleteAt: expiresAt },
      },
    );

    if (!result.matchedCount) {
      return res.status(409).json({ message: "A newer verification request exists. Request a new code if needed." });
    }

    return res.json({ challengeId });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(429).json({ message: "Wait a minute before requesting a new code." });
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

    if (typeof challengeId !== "string" || challengeId.length !== 36 ||
        typeof otp !== "string" || !/^\d{4}$/.test(otp)) {
      return res.status(400).json({ message: "Enter the four-digit verification code sent to your email." });
    }

    if (await User.exists({ email })) {
      return res.status(400).json({ message: "User already exists" });
    }

    const activeChallenge = {
      _id: email,
      challengeId,
      expiresAt: { $gt: new Date() },
      attemptsRemaining: { $gt: 0 },
    };
    const digest = hashSignupOtp(challengeId, email, otp);
    const consumed = await SignupOtp.updateOne(
      { ...activeChallenge, digest },
      { $unset: { digest: "" }, $set: { attemptsRemaining: 0 } },
    );

    if (!consumed.matchedCount) {
      const failed = await SignupOtp.findOneAndUpdate(
        { ...activeChallenge, digest: { $ne: digest } },
        { $inc: { attemptsRemaining: -1 } },
        { returnDocument: "after" },
      );
      const message = failed?.attemptsRemaining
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
