const { createHmac, randomInt, randomUUID } = require("node:crypto");
const EmailOtp = require("../models/EmailOtp");
const sendEmailOtp = require("./sendEmailOtp");

const resendCooldownMs = 60_000;
const sendWindowMs = 60 * 60_000;
const maxSendsPerWindow = 5;
const maxAttempts = 5;

class EmailOtpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// Keep existing signup records addressable by email. The space separates admin keys
// from signup email addresses, which cannot contain whitespace.
const recordId = (purpose, email) => purpose === "signup-otp" ? email : `${purpose} ${email}`;

const hashOtp = (purpose, challengeId, email, otp) =>
  createHmac("sha256", process.env.JWT_SECRET)
    .update(JSON.stringify([purpose, challengeId, email, otp]))
    .digest("hex");

const isEmailOtpSubmission = (challengeId, otp) =>
  typeof challengeId === "string" && challengeId.length === 36 &&
  typeof otp === "string" && /^[0-9]{4}$/.test(otp);

const issueEmailOtp = async ({ purpose, email, action, expiresInMinutes }) => {
  if (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM || !process.env.JWT_SECRET) {
    throw new EmailOtpError(503, "Email verification is temporarily unavailable.");
  }

  const _id = recordId(purpose, email);
  const previous = await EmailOtp.findById(_id).lean();
  const now = Date.now();
  if (previous?.nextSendAt > now) {
    const seconds = Math.ceil((previous.nextSendAt - now) / 1000);
    throw new EmailOtpError(429, `Wait ${seconds} seconds before requesting a new code.`);
  }

  const withinSendWindow = previous?.sendWindowEndsAt > now;
  const sendCount = withinSendWindow ? previous.sendCount + 1 : 1;
  if (sendCount > maxSendsPerWindow) {
    const minutes = Math.ceil((previous.sendWindowEndsAt - now) / 60_000);
    throw new EmailOtpError(429, `Too many codes requested. Try again in ${minutes} minute(s).`);
  }

  const sendWindowEndsAt = withinSendWindow ? previous.sendWindowEndsAt : new Date(now + sendWindowMs);
  const nextSendAt = new Date(now + resendCooldownMs);

  // Only one request can reserve a send for the same record and cooldown.
  try {
    await EmailOtp.updateOne(
      { _id, nextSendAt: previous?.nextSendAt ?? { $exists: false } },
      { $set: { nextSendAt, sendWindowEndsAt, sendCount }, $max: { deleteAt: sendWindowEndsAt } },
      { upsert: true },
    );
  } catch (error) {
    if (error.code !== 11000) throw error;
    throw new EmailOtpError(429, "Wait a minute before requesting a new code.");
  }

  const challengeId = randomUUID();
  const otp = String(randomInt(10_000)).padStart(4, "0");
  const digest = hashOtp(purpose, challengeId, email, otp);

  try {
    await sendEmailOtp({ email, otp, expiresInMinutes, action });
  } catch (error) {
    console.error("Verification email failed:", error.message);
    throw new EmailOtpError(502, "Could not send the verification code. Try again in a minute.");
  }

  const expiresAt = new Date(Date.now() + expiresInMinutes * 60_000);
  const result = await EmailOtp.updateOne(
    { _id, nextSendAt },
    {
      $set: { challengeId, digest, expiresAt, attemptsRemaining: maxAttempts },
      $max: { deleteAt: expiresAt },
    },
  );
  if (!result.matchedCount) {
    throw new EmailOtpError(409, "A newer verification request exists. Request a new code if needed.");
  }

  return challengeId;
};

const verifyEmailOtp = async ({ purpose, email, challengeId, otp }) => {
  const activeChallenge = {
    _id: recordId(purpose, email),
    challengeId,
    expiresAt: { $gt: new Date() },
    attemptsRemaining: { $gt: 0 },
  };
  const digest = hashOtp(purpose, challengeId, email, otp);
  const consumed = await EmailOtp.updateOne(
    { ...activeChallenge, digest },
    { $unset: { digest: "" }, $set: { attemptsRemaining: 0 } },
  );
  if (consumed.matchedCount) return "verified";

  const failed = await EmailOtp.findOneAndUpdate(
    { ...activeChallenge, digest: { $ne: digest } },
    { $inc: { attemptsRemaining: -1 } },
    { returnDocument: "after" },
  );
  return failed?.attemptsRemaining ? "incorrect" : "unavailable";
};

module.exports = { EmailOtpError, issueEmailOtp, isEmailOtpSubmission, verifyEmailOtp };
