const nodemailer = require('nodemailer');
const config = require('../config');
const logger = require('./logger');

let transporter = null;

const getTransporter = () => {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: config.email.host,
      port: config.email.port,
      secure: config.email.secure,
      auth: {
        user: config.email.user,
        pass: config.email.pass,
      },
    });
  }
  return transporter;
};

const sendEmail = async ({ to, subject, html, text }) => {
  try {
    const transport = getTransporter();
    const info = await transport.sendMail({
      from: `"MP Police Cyber Internship" <${config.email.from}>`,
      to,
      subject,
      html,
      text,
    });
    logger.info(`Email sent: ${info.messageId} to ${to}`);
    return info;
  } catch (error) {
    logger.error(`Email send error: ${error.message}`);
    throw error;
  }
};

const sendCredentialsEmail = async (student, password) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background-color: #1a237e; color: white; padding: 20px; text-align: center;">
        <h1>MP Police Cyber Internship Program</h1>
        <p>Cyber Headquarters, Madhya Pradesh</p>
      </div>
      <div style="padding: 20px; border: 1px solid #e0e0e0;">
        <h2>Welcome, ${student.name}!</h2>
        <p>You have been registered for the MP Police Cyber Internship Program.</p>
        <p>Here are your login credentials:</p>
        <table style="border-collapse: collapse; width: 100%;">
          <tr><td style="padding: 8px; border: 1px solid #ddd;"><strong>User ID</strong></td><td style="padding: 8px; border: 1px solid #ddd;">${student.userId}</td></tr>
          <tr><td style="padding: 8px; border: 1px solid #ddd;"><strong>Email</strong></td><td style="padding: 8px; border: 1px solid #ddd;">${student.email}</td></tr>
          <tr><td style="padding: 8px; border: 1px solid #ddd;"><strong>Password</strong></td><td style="padding: 8px; border: 1px solid #ddd;">${password}</td></tr>
        </table>
        <p style="color: #d32f2f; margin-top: 16px;"><strong>Important:</strong> Please change your password after first login.</p>
        <p>Portal URL: <a href="${config.frontendUrl}">${config.frontendUrl}</a></p>
      </div>
      <div style="background-color: #f5f5f5; padding: 10px; text-align: center; font-size: 12px;">
        <p>This is an automated email from MP Police Cyber Internship ERP</p>
      </div>
    </div>
  `;

  return sendEmail({
    to: student.email,
    subject: 'MP Police Cyber Internship - Your Login Credentials',
    html,
    text: `Welcome ${student.name}! Your User ID: ${student.userId}, Password: ${password}. Please change your password after first login.`,
  });
};

const sendPasswordResetEmail = async (email, resetToken) => {
  const resetUrl = `${config.frontendUrl}/auth/reset-password?token=${resetToken}`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background-color: #1a237e; color: white; padding: 20px; text-align: center;">
        <h1>Password Reset</h1>
      </div>
      <div style="padding: 20px;">
        <p>You requested a password reset. Click the link below:</p>
        <a href="${resetUrl}" style="display: inline-block; padding: 12px 24px; background-color: #1a237e; color: white; text-decoration: none; border-radius: 4px;">Reset Password</a>
        <p style="margin-top: 16px; color: #666;">This link expires in 1 hour.</p>
      </div>
    </div>
  `;

  return sendEmail({
    to: email,
    subject: 'MP Police Cyber Internship - Password Reset',
    html,
    text: `Password reset link: ${resetUrl}. This link expires in 1 hour.`,
  });
};

module.exports = { sendEmail, sendCredentialsEmail, sendPasswordResetEmail };
