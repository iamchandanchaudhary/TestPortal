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
      subject: "Your TestPortal verification code",
      text: `Your TestPortal ${action} code is ${otp}. It expires in ${expiresInMinutes} minutes. If you did not request this code, you can ignore this email.`,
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
