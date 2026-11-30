const { createHash, timingSafeEqual } = require("node:crypto");
const jwt = require("jsonwebtoken");

const otpChallengePurpose = "admin-login-otp";
const hashOtp = (otp) => createHash("sha256").update(otp).digest();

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

    if (!process.env.DEFAULT_OTP) {
      return res.status(503).json({
        success: false,
        message: "Admin verification is unavailable",
      });
    }

    const challenge = jwt.sign(
      { email: adminEmail, purpose: otpChallengePurpose },
      process.env.JWT_SECRET,
      { expiresIn: "5m" }
    );

    res.status(200).json({ success: true, challenge });
  } catch (error) {
    console.error("Admin login error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const verifyAdminOtp = async (req, res) => {
  const { challenge, otp } = req.body ?? {};
  if (typeof challenge !== "string" || !challenge || typeof otp !== "string" || !otp) {
    return res.status(400).json({
      success: false,
      message: "Login challenge and OTP are required",
    });
  }

  const adminEmail = process.env.ADMIN_EMAIL;
  const defaultOtp = process.env.DEFAULT_OTP;
  if (!defaultOtp) {
    return res.status(503).json({
      success: false,
      message: "Admin verification is unavailable",
    });
  }

  let login;
  try {
    login = jwt.verify(challenge, process.env.JWT_SECRET);
  } catch {
    // An invalid or expired challenge requires a new sign-in attempt.
  }

  if (login?.purpose !== otpChallengePurpose || login.email !== adminEmail) {
    return res.status(401).json({
      success: false,
      message: "Login attempt expired or invalid. Go back and sign in again.",
    });
  }

  if (!timingSafeEqual(hashOtp(otp), hashOtp(defaultOtp))) {
    return res.status(401).json({
      success: false,
      message: "Invalid verification code",
    });
  }

  try {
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
    console.error("Admin OTP verification error:", error);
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
