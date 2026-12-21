import OTP from "../models/otpModel.js";

export async function sendOtpService(email) {
  const normalizedEmail = email?.trim().toLowerCase();
  if (!normalizedEmail) {
    throw new Error("Please enter a valid email address.");
  }

  const otp = Math.floor(1000 + Math.random() * 9000).toString();

  // Upsert OTP (replace if it already exists)
  await OTP.findOneAndUpdate(
    { email: normalizedEmail },
    { otp, createdAt: new Date() },
    { upsert: true }
  );

  const html = `
    <div style="font-family:sans-serif;">
      <h2>Your OTP is: ${otp}</h2>
      <p>This OTP is valid for 10 minutes.</p>
    </div>
  `;

  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      accept: "application/json",
      "api-key": process.env.BREVO_API_KEY,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      sender: {
        name: "Storage App",
        email: process.env.GMAIL_MAIL,
      },
      to: [{ email: normalizedEmail }],
      subject: "Storage App OTP",
      htmlContent: html,
    }),
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.message || "Failed to send OTP email");
  }

  const data = await response.json();
  console.log(`OTP sent to ${normalizedEmail} | Brevo messageId:`, data.messageId);

  return { success: true, message: `OTP sent successfully on ${normalizedEmail}` };
}
