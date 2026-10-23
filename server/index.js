const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

function buildTransporter() {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const secureEnv = String(process.env.SMTP_SECURE || '').toLowerCase();
  const secure = secureEnv === 'true' || secureEnv === 'ssl' || secureEnv === 'smtps' || port === 465;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) {
    throw new Error('Missing SMTP configuration. Check SMTP_HOST, SMTP_USER, and SMTP_PASS.');
  }

  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass }
  });
}

function required(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.post('/api/contact', async (req, res) => {
  const { name, email, phone, service, message } = req.body || {};

  if (!required(name) || !required(email) || !required(phone) || !required(message)) {
    return res.status(400).json({
      ok: false,
      error: 'Missing required fields: name, email, phone, message.'
    });
  }

  const mailTo = process.env.MAIL_TO || 'lucas98roma@gmail.com, e.villarbarrera@gmail.com';
  const mailFrom = process.env.MAIL_FROM || process.env.SMTP_USER;

  const text = [
    'New Contact Request',
    '',
    `Name: ${name}`,
    `Email: ${email}`,
    `Phone: ${phone}`,
    `Service: ${service || 'N/A'}`,
    '',
    'Message:',
    message
  ].join('\n');

  const html = `
    <h2>New Contact Request</h2>
    <p><strong>Name:</strong> ${String(name)}</p>
    <p><strong>Email:</strong> ${String(email)}</p>
    <p><strong>Phone:</strong> ${String(phone)}</p>
    <p><strong>Service:</strong> ${String(service || 'N/A')}</p>
    <p><strong>Message:</strong></p>
    <p>${String(message).replace(/\n/g, '<br/>')}</p>
  `;

  try {
    const transporter = buildTransporter();

    await transporter.sendMail({
      from: mailFrom,
      to: mailTo,
      replyTo: email,
      subject: `New Contact Request - ${name}`,
      text,
      html
    });

    return res.json({ ok: true });
  } catch (error) {
    console.error('Contact email send failed:', error);
    return res.status(500).json({
      ok: false,
      error: 'Unable to send email right now.'
    });
  }
});

const port = Number(process.env.PORT || 3001);
app.listen(port, () => {
  console.log(`Contact API listening on http://localhost:${port}`);
});
