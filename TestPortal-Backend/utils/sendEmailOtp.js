const buildOtpEmail = require("../emails/otpEmail");

const sendEmailOtp = async ({ email, otp, expiresInMinutes, action }) => {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM,
      to: [email],
      ...buildOtpEmail({ otp, expiresInMinutes, action }),
    }),
    signal: AbortSignal.timeout(10000),
  });

  if (!response.ok) {
    await response.body?.cancel();
    throw new Error(`Resend returned HTTP ${response.status}`);
  }

  await response.json();
};

module.exports = sendEmailOtp;
