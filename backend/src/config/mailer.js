require('dotenv').config();
const nodemailer = require('nodemailer');
const logger = require('./logger');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT) || 587,
  secure: parseInt(process.env.SMTP_PORT) === 465,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
  tls: {
    rejectUnauthorized: false,
  },
});

const verifyMailer = async () => {
  try {
    await transporter.verify();
    logger.info('SMTP Mailer connected successfully');
    return true;
  } catch (error) {
    logger.warn('SMTP Mailer connection failed (email features disabled):', error.message);
    return false; // Non-fatal — server continues
  }
};

module.exports = { transporter, verifyMailer };
