const nodemailer = require('nodemailer');

function resolveSmtpConfig() {
  const user = (process.env.SMTP_USER || '').trim();
  const pass = (process.env.SMTP_PASS || '').trim();
  let host = (process.env.SMTP_HOST || '').trim();
  let port = parseInt(process.env.SMTP_PORT || '587', 10);

  if (!host && user) {
    const lower = user.toLowerCase();
    if (lower.endsWith('@gmail.com') || lower.endsWith('@googlemail.com')) {
      host = 'smtp.gmail.com';
      port = 587;
    } else if (lower.endsWith('@outlook.com') || lower.endsWith('@hotmail.com') || lower.endsWith('@live.com')) {
      host = 'smtp-mail.outlook.com';
      port = 587;
    }
  }

  return { host, port, user, pass };
}

function isGmailWebhookConfigured() {
  return Boolean((process.env.GMAIL_WEBHOOK_URL || '').trim());
}

function isBrevoConfigured() {
  return Boolean((process.env.BREVO_API_KEY || '').trim());
}

function isSmtpConfigured() {
  if (isGmailWebhookConfigured() || isBrevoConfigured()) return true;
  const cfg = resolveSmtpConfig();
  return Boolean(cfg.host && cfg.user && cfg.pass);
}

function buildOtpEmailContent(otpCode) {
  const subject = 'Talent Hunt • Email Verification Code (OTP)';
  const text = `Your Talent Hunt email verification code is: ${otpCode}\n\nThis code is valid for 10 minutes. Do not share it with anyone.`;
  const html = `
      <div style="font-family: Georgia, serif; max-width: 520px; margin: 0 auto; padding: 24px; border: 2px solid #f2a51e; border-radius: 16px; background: #fffdf7; color: #17477f;">
        <h2 style="margin-top: 0;">🏆 Talent Hunt Email Verification</h2>
        <p style="font-family: sans-serif; color: #334155;">Use the verification code below to verify your email address for registration:</p>
        <div style="font-family: monospace; font-size: 28px; font-weight: 800; letter-spacing: 6px; text-align: center; padding: 16px; background: #17477f; color: #ffffff; border-radius: 10px; margin: 18px 0;">
          ${otpCode}
        </div>
        <p style="font-family: sans-serif; font-size: 13px; color: #64748b;">This code expires in 10 minutes. If you did not request this, please ignore this email.</p>
      </div>
    `;
  return { subject, text, html };
}

/**
 * Dispatches a 6-digit email verification OTP via Brevo HTTPS API (preferred on cloud hosts)
 * or SMTP (Nodemailer), falling back to console logging in sandbox/dev when unconfigured.
 */
async function sendEmailOtp(toEmail, otpCode) {
  if (!isSmtpConfigured()) {
    console.log(`📧 [EMAIL OTP SANDBOX] To: ${toEmail} | Code: ${otpCode} (valid 10 mins)`);
    return { sent: false, sandbox: true };
  }

  const { subject, text, html } = buildOtpEmailContent(otpCode);

  if (isGmailWebhookConfigured()) {
    const webhookUrl = process.env.GMAIL_WEBHOOK_URL.trim();
    const webhookSecret = (process.env.GMAIL_WEBHOOK_SECRET || '').trim();
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      redirect: 'follow',
      body: JSON.stringify({
        to: toEmail,
        subject,
        text,
        html,
        ...(webhookSecret ? { secret: webhookSecret } : {})
      }),
      signal: AbortSignal.timeout(15000)
    });

    const rawText = await response.text().catch(() => '');
    if (!response.ok) {
      throw new Error(`Gmail Webhook error (${response.status}): ${rawText.slice(0, 200)}`);
    }
    try {
      const parsed = JSON.parse(rawText);
      if (parsed && parsed.ok === false) {
        throw new Error(`Gmail Webhook rejected: ${parsed.error || 'unknown error'}`);
      }
    } catch (e) {
      if (e.message && e.message.startsWith('Gmail Webhook rejected:')) throw e;
    }

    return { sent: true, sandbox: false, provider: 'gmail_apps_script' };
  }

  if (isBrevoConfigured()) {
    const apiKey = process.env.BREVO_API_KEY.trim();
    const senderEmail = (
      process.env.BREVO_SENDER_EMAIL ||
      process.env.SMTP_USER ||
      process.env.ADMIN_EMAIL ||
      'abhijit.jitu4u@gmail.com'
    ).trim();

    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'accept': 'application/json',
        'content-type': 'application/json',
        'api-key': apiKey
      },
      body: JSON.stringify({
        sender: { name: 'Talent Hunt', email: senderEmail },
        to: [{ email: toEmail }],
        subject,
        textContent: text,
        htmlContent: html
      }),
      signal: AbortSignal.timeout(10000)
    });

    if (!response.ok) {
      const errBody = await response.text().catch(() => '');
      throw new Error(`Brevo API error (${response.status}): ${errBody}`);
    }

    return { sent: true, sandbox: false, provider: 'brevo' };
  }

  const cfg = resolveSmtpConfig();
  const transporter = nodemailer.createTransport({
    host: cfg.host,
    port: cfg.port,
    secure: cfg.port === 465,
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 10000,
    auth: {
      user: cfg.user,
      pass: cfg.pass
    }
  });

  const from = (process.env.SMTP_FROM || `"Talent Hunt" <${cfg.user}>`).trim();

  await transporter.sendMail({
    from,
    to: toEmail,
    subject,
    text,
    html
  });

  return { sent: true, sandbox: false, provider: 'smtp' };
}

module.exports = { isSmtpConfigured, sendEmailOtp };
