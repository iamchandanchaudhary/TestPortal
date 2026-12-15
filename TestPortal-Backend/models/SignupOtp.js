const mongoose = require("mongoose");

const signupOtpSchema = new mongoose.Schema({
  _id: String, // Normalized signup email
  challengeId: String,
  digest: String,
  expiresAt: Date,
  attemptsRemaining: Number,
  nextSendAt: Date,
  sendWindowEndsAt: Date,
  sendCount: Number,
  deleteAt: { type: Date, expires: 0 },
});

module.exports = mongoose.model("SignupOtp", signupOtpSchema);
