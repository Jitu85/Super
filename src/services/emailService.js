const nodemailer = require('nodemailer');

function isSmtpConfigured() {
  return Boolean(
    process.env.SMTP_HOST &&
    process.env.SMTP_USER &&
    process.env.SMTP_PASS
  );
}

/**
 * Dispatches a 6-digit email verification OTP via SMTP (Nodemailer).
 * Falls back to server-side console logging in sandbox/dev when SMTP is unconfigured.
 */
async function sendEmailOtp(toEmail, otpCode) {
  if (!isSmtpConfigured()) {
    console.log(`📧 [EMAIL OTP SANDBOX] To: ${toEmail} | Code: ${otpCode} (valid 10 mins)`);
    return { sent: false, sandbox: true };
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST.trim(),
    port: parseInt(process.env.SMTP_PORT || '587', 10),
    secure: String(process.env.SMTP_PORT || '587') === '465',
    auth: {
      user: process.env.SMTP_USER.trim(),
      pass: process.env.SMTP_PASS.trim()
    }
  });

  const from = (process.env.SMTP_FROM || `"Talent Hunt" <${process.env.SMTP_USER.trim()}>`).trim();

  await transporter.sendMail({
    from,
    to: toEmail,
    subject: 'Talent Hunt • Email Verification Code (OTP)',
    text: `Your Talent Hunt email verification code is: ${otpCode}\n\nThis code is valid for 10 minutes. Do not share it with anyone.`,
    html: `
      <div style="font-family: Georgia, serif; max-width: 520px; margin: 0 auto; padding: 24px; border: 2px solid #f2a51e; border-radius: 16px; background: #fffdf7; color: #17477f;">
        <h2 style="margin-top: 0;">🏆 Talent Hunt Email Verification</h2>
        <p style="font-family: sans-serif; color: #334155;">Use the verification code below to verify your email address for registration:</p>
        <div style="font-family: monospace; font-size: 28px; font-weight: 800; letter-spacing: 6px; text-align: center; padding: 16px; background: #17477f; color: #ffffff; border-radius: 10px; margin: 18px 0;">
          ${otpCode}
        </div>
        <p style="font-family: sans-serif; font-size: 13px; color: #64748b;">This code expires in 10 minutes. If you did not request this, please ignore this email.</p>
      </div>
    `
  });

  return { sent: true, sandbox: false };
}

module.exports = { isSmtpConfigured, sendEmailOtp };
