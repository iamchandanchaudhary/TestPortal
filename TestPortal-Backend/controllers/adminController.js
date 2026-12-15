const jwt = require("jsonwebtoken");
const { EmailOtpError, issueEmailOtp, isEmailOtpSubmission, verifyEmailOtp } = require("../utils/emailOtp");

const otpChallengePurpose = "admin-login-otp";

const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body ?? {};

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const adminEmail = process.env.ADMIN_EMAIL;
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (email !== adminEmail || password !== adminPassword) {
      return res.status(401).json({
        success: false,
        message: "Invalid admin credentials",
      });
    }

    const { challengeId, otpBypass } = await issueEmailOtp({
      purpose: otpChallengePurpose,
      email: adminEmail,
      action: "admin sign-in",
      expiresInMinutes: 5,
    });

    res.status(200).json({ success: true, challenge: challengeId, otpBypass });
  } catch (error) {
    if (error instanceof EmailOtpError) {
      return res.status(error.status).json({ success: false, message: error.message });
    }
    console.error("Admin login error:", error.name);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const verifyAdminOtp = async (req, res) => {
  const { challenge, otp } = req.body ?? {};
  if (!isEmailOtpSubmission(challenge, otp)) {
    return res.status(400).json({
      success: false,
      message: "Enter your four-digit verification code.",
    });
  }

  const adminEmail = process.env.ADMIN_EMAIL;
  if (!adminEmail || !process.env.JWT_SECRET) {
    return res.status(503).json({
      success: false,
      message: "Admin verification is unavailable",
    });
  }

  try {
    const verification = await verifyEmailOtp({
      purpose: otpChallengePurpose,
      email: adminEmail,
      challengeId: challenge,
      otp,
    });
    if (verification !== "verified") {
      const message = verification === "incorrect"
        ? "Incorrect verification code. Please try again."
        : "This code can no longer be used. Go back to login to request a new code.";
      return res.status(401).json({ success: false, message });
    }

    const token = jwt.sign(
      {
        email: adminEmail,
        isAdmin: true,
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(200).json({
      success: true,
      message: "Admin login successful",
      token,
      admin: {
        email: adminEmail,
        isAdmin: true,
      },
    });
  } catch (error) {
    if (error instanceof EmailOtpError) {
      return res.status(error.status).json({ success: false, message: error.message });
    }
    console.error("Admin OTP verification error:", error.name);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const verifyAdmin = async (req, res) => {
  res.status(200).json({
    success: true,
    message: "Admin verified",
    admin: req.admin,
  });
};

module.exports = {
  adminLogin,
  verifyAdminOtp,
  verifyAdmin,
};
