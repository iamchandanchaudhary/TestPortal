const mongoose = require("mongoose");

const emailOtpSchema = new mongoose.Schema({
  _id: String,
  challengeId: String,
  digest: String,
  expiresAt: Date,
  attemptsRemaining: Number,
  nextSendAt: Date,
  sendWindowEndsAt: Date,
  sendCount: Number,
  deleteAt: { type: Date, expires: 0 },
}, { collection: "signupotps" });

module.exports = mongoose.model("EmailOtp", emailOtpSchema);
