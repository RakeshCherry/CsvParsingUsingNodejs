const nodemailer = require('nodemailer');

// Configure SMTP transport using environment variables
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT),
  secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

// Email sender and recipients from environment
const FROM_EMAIL = process.env.FROM_EMAIL;
const TO_EMAIL = process.env.TO_EMAIL;

// Send notification email
async function sendNotificationEmail(type, fileName, details) {
  let subject, text;

  if (type === 'success') {
    subject = `CSV Processed Successfully: ${fileName}`;
    text = `File ${fileName} processed successfully.\nTotal records: ${details}`;
  } else {
    subject = `CSV Processing Failed: ${fileName}`;
    text = `File ${fileName} failed to process.\nErrors:\n${Array.isArray(details) ? details.join('\n') : details}`;
  }

  await transporter.sendMail({
    from: FROM_EMAIL,
    to: TO_EMAIL,
    subject,
    text
  });
}

module.exports = { sendNotificationEmail };