/**
 * Email Processor
 * 
 * Handles actual email sending logic
 * Integrates with nodemailer for email delivery
 */

const nodemailer = require('nodemailer');

// Email transporter configuration
let transporter = null;

/**
 * Get or create email transporter
 */
function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.EMAIL_PORT) || 587,
      secure: false, // true for 465, false for other ports
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
      },
    });
    
    // Verify connection
    transporter.verify((error, success) => {
      if (error) {
        console.error('❌ Email transporter verification failed:', error);
      } else {
        console.log('✅ Email transporter is ready');
      }
    });
  }
  return transporter;
}

/**
 * Process email job
 */
async function processEmail(job) {
  try {
    const { to, subject, template, ...data } = job.data;
    
    console.log(`📧 Sending email to ${to} with template: ${template}`);
    
    const mailOptions = {
      from: process.env.EMAIL_FROM || 'noreply@rideaway.com',
      to: to,
      subject: subject,
      html: generateEmailTemplate(template, data),
    };
    
    const transporter = getTransporter();
    const info = await transporter.sendMail(mailOptions);
    
    console.log(`✅ Email sent successfully: ${info.messageId}`);
    
    return {
      success: true,
      messageId: info.messageId,
      to: to,
      template: template,
    };
  } catch (error) {
    console.error('❌ Email sending failed:', error);
    throw error;
  }
}

/**
 * Generate email template HTML
 */
function generateEmailTemplate(template, data) {
  const templates = {
    'welcome': `
      <h1>Welcome to RideAway!</h1>
      <p>Hello ${data.userName},</p>
      <p>Thank you for joining RideAway. We're excited to have you on board!</p>
      <p>You can now start browsing and booking vehicles.</p>
      <p>Best regards,<br>The RideAway Team</p>
    `,
    'booking-approved': `
      <h1>Booking Approved!</h1>
      <p>Hello ${data.userName},</p>
      <p>Your booking has been approved for <strong>${data.carName}</strong>.</p>
      <p>Booking ID: ${data.bookingId}</p>
      <p>You can now proceed with payment.</p>
      <p>Best regards,<br>The RideAway Team</p>
    `,
    'booking-rejected': `
      <h1>Booking Rejected</h1>
      <p>Hello ${data.userName},</p>
      <p>Your booking has been rejected for <strong>${data.carName}</strong>.</p>
      <p>Booking ID: ${data.bookingId}</p>
      <p>Reason: ${data.reason || 'No reason provided'}</p>
      <p>Please contact support for more information.</p>
      <p>Best regards,<br>The RideAway Team</p>
    `,
    'booking-completed': `
      <h1>Booking Completed</h1>
      <p>Hello ${data.userName},</p>
      <p>Your booking has been completed for <strong>${data.carName}</strong>.</p>
      <p>Booking ID: ${data.bookingId}</p>
      <p>Thank you for using RideAway!</p>
      <p>Best regards,<br>The RideAway Team</p>
    `,
    'password-reset': `
      <h1>Password Reset Request</h1>
      <p>Hello ${data.userName},</p>
      <p>You requested to reset your password.</p>
      <p>Click the link below to reset your password:</p>
      <p><a href="${data.resetLink}">Reset Password</a></p>
      <p>This link will expire in 1 hour.</p>
      <p>If you didn't request this, please ignore this email.</p>
      <p>Best regards,<br>The RideAway Team</p>
    `,
    'payment-success': `
      <h1>Payment Successful</h1>
      <p>Hello ${data.userName},</p>
      <p>Your payment has been successfully processed.</p>
      <p>Booking ID: ${data.bookingId}</p>
      <p>Vehicle: ${data.carName}</p>
      <p>Amount: ₹${data.amount}</p>
      <p>Thank you for your payment!</p>
      <p>Best regards,<br>The RideAway Team</p>
    `,
  };
  
  return templates[template] || `
    <h1>RideAway Notification</h1>
    <p>Hello ${data.userName || 'User'},</p>
    <p>This is a notification from RideAway.</p>
  `;
}

/**
 * Close transporter connection
 */
async function closeTransporter() {
  if (transporter) {
    await transporter.close();
    transporter = null;
    console.log('📧 Email transporter closed');
  }
}

module.exports = {
  processEmail,
  closeTransporter,
};