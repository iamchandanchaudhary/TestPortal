const buildOtpEmail = ({ otp, expiresInMinutes, action }) => {
  const isAdminSignIn = action === "admin sign-in";
  const heading = isAdminSignIn ? "Confirm your admin sign-in" : "Verify your email address";
  const instructions = isAdminSignIn
    ? "Enter the code below to sign in to the Test Portal admin dashboard."
    : "Enter the code below to finish creating your Test Portal account.";
  const expiry = `This code expires in ${expiresInMinutes} minutes.`;
  const disregard = "If you did not request this code, you can ignore this email.";

  return {
    subject: isAdminSignIn ? "Your Test Portal admin sign-in code" : "Your Test Portal signup code",
    text: [
      "Test Portal",
      heading,
      instructions,
      `Verification code: ${otp}`,
      expiry,
      disregard,
    ].join("\n\n"),
    html: `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${heading} | Test Portal</title>
  </head>
  <body style="margin:0;padding:0;background-color:#edf2ff;color:#1e304e;font-family:Inter,Arial,sans-serif;">
    <div style="display:none;max-height:0;max-width:0;overflow:hidden;opacity:0;mso-hide:all;">
      ${heading}. ${expiry}
    </div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="#edf2ff" style="width:100%;background-color:#edf2ff;">
      <tr>
        <td align="center" style="padding:32px 16px;">
          <!--[if mso]><table role="presentation" width="560" cellspacing="0" cellpadding="0"><tr><td><![endif]-->
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="#ffffff" style="max-width:560px;border:1px solid #d8e3f5;border-radius:16px;background-color:#ffffff;box-shadow:0 8px 28px rgba(1,39,95,0.08);">
            <tr>
              <td bgcolor="#01275f" style="padding:21px 26px;border-radius:15px 15px 0 0;background-color:#01275f;background-image:linear-gradient(110deg,#01275f,#3476d9);color:#ffffff;font-family:Inter,Arial,sans-serif;font-size:21px;line-height:28px;font-weight:700;letter-spacing:-0.3px;">
                Test Portal
              </td>
            </tr>
            <tr>
              <td style="padding:30px 26px 28px;font-family:Inter,Arial,sans-serif;">
                <h1 style="margin:0 0 12px;color:#01275f;font-size:29px;line-height:36px;letter-spacing:-0.5px;">${heading}</h1>
                <p style="margin:0 0 22px;color:#42546d;font-size:16px;line-height:25px;">${instructions}</p>
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="width:100%;">
                  <tr>
                    <td align="center" bgcolor="#eef5ff" style="padding:18px 12px;border:1px solid #cbdffc;border-radius:12px;background-color:#eef5ff;">
                      <p style="margin:0 0 7px;color:#244c83;font-family:Inter,Arial,sans-serif;font-size:14px;line-height:20px;font-weight:600;">Verification code</p>
                      <p dir="ltr" style="margin:0;padding-left:8px;color:#01275f;font-family:Consolas,'Courier New',monospace;font-size:44px;line-height:52px;font-weight:700;letter-spacing:8px;">${otp}</p>
                    </td>
                  </tr>
                </table>
                <p style="margin:14px 0 0;color:#42546d;font-size:14px;line-height:22px;">${expiry}</p>
              </td>
            </tr>
            <tr>
              <td bgcolor="#f7faff" style="padding:17px 26px;border-top:1px solid #dfe9f7;border-radius:0 0 15px 15px;background-color:#f7faff;color:#42546d;font-family:Inter,Arial,sans-serif;font-size:13px;line-height:21px;">
                ${disregard}
              </td>
            </tr>
          </table>
          <!--[if mso]></td></tr></table><![endif]-->
        </td>
      </tr>
    </table>
  </body>
</html>`,
  };
};

module.exports = buildOtpEmail;
