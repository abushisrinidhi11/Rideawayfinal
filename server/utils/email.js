const nodemailer = require('nodemailer');

const getTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: process.env.SMTP_PORT || 587,
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
};

const getBaseTemplate = (content) => `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><style>
  body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #F8FAFC; margin: 0; padding: 20px; }
  .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
  .header { background: #2563EB; padding: 30px; text-align: center; }
  .header h1 { color: white; margin: 0; font-size: 24px; }
  .body { padding: 30px; color: #0F172A; line-height: 1.6; }
  .footer { padding: 20px 30px; text-align: center; color: #94A3B8; font-size: 12px; border-top: 1px solid #E2E8F0; }
  .btn { display: inline-block; background: #2563EB; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600; margin-top: 16px; }
</style></head>
<body>
  <div class="container">
    <div class="header"><h1>RideAway</h1></div>
    <div class="body">${content}</div>
    <div class="footer">&copy; ${new Date().getFullYear()} RideAway. All rights reserved.</div>
  </div>
</body>
</html>`;

const sendEmail = async ({ to, subject, html }) => {
  try {
    const transporter = getTransporter();
    await transporter.sendMail({ from: `"RideAway" <${process.env.SMTP_USER}>`, to, subject, html });
  } catch (err) {
    console.error('Email send error:', err.message);
  }
};

const templates = {
  bookingCreated: (data) => getBaseTemplate(`
    <h2>New Booking Request</h2>
    <p>Hello ${data.ownerName},</p>
    <p>You have a new booking request for <strong>${data.vehicleName}</strong>.</p>
    <p><strong>Pickup:</strong> ${data.pickupLocation}<br/><strong>Dates:</strong> ${data.dates}<br/><strong>Amount:</strong> $${data.amount}</p>
    <a href="${data.link}" class="btn">Review Booking</a>
  `),
  bookingApproved: (data) => getBaseTemplate(`
    <h2>Booking Approved</h2>
    <p>Hello ${data.renterName},</p>
    <p>Your booking for <strong>${data.vehicleName}</strong> has been approved by the owner.</p>
    <p>Please proceed to payment to confirm your reservation.</p>
    <a href="${data.link}" class="btn">Pay Now</a>
  `),
  paymentSuccess: (data) => getBaseTemplate(`
    <h2>Payment Successful</h2>
    <p>Hello ${data.name},</p>
    <p>Your payment of <strong>$${data.amount}</strong> for <strong>${data.vehicleName}</strong> was successful.</p>
    <p><strong>Transaction ID:</strong> ${data.transactionId}</p>
    <a href="${data.link}" class="btn">View Booking</a>
  `),
  verificationApproved: (data) => getBaseTemplate(`
    <h2>Verification Approved</h2>
    <p>Hello ${data.name},</p>
    <p>Your owner verification has been approved. You can now list vehicles and accept bookings on RideAway.</p>
    <a href="${data.link}" class="btn">Go to Dashboard</a>
  `),
  otp: (data) => getBaseTemplate(`
    <h2>Your Login Code</h2>
    <p>Hello,</p>
    <p>Use the code below to log in to your RideAway account. It expires in 5 minutes.</p>
    <div style="text-align:center; margin: 24px 0;">
      <span style="display:inline-block; font-size: 32px; font-weight: 700; letter-spacing: 8px; color: #0F172A; background: #F1F5F9; padding: 16px 24px; border-radius: 12px;">${data.otp}</span>
    </div>
    <p style="color: #64748B; font-size: 13px;">If you did not request this code, you can safely ignore this email.</p>
  `),
};

module.exports = { sendEmail, templates };
