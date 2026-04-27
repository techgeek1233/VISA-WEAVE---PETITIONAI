const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
  // Create a mock/real transporter
  // For production, use actual SMTP settings
  let transporter;

  if (process.env.NODE_ENV === 'production') {
    transporter = nodemailer.createTransport({
      service: process.env.EMAIL_SERVICE,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
  } else {
    // Mock Ethereal account for development
    if (!process.env.EMAIL_USER || process.env.EMAIL_USER.includes('placeholder')) {
      console.log('--- 📧 SIMULATED EMAIL SENT ---');
      console.log(`To: ${options.email}`);
      console.log(`Subject: ${options.subject}`);
      console.log(`Message: ${options.message || 'HTML Content (see code)'}`);
      console.log('-------------------------------');
      return;
    }
    transporter = nodemailer.createTransport({
      host: "smtp.ethereal.email",
      port: 587,
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
  }

  const message = {
    from: `${process.env.FROM_NAME} <${process.env.FROM_EMAIL}>`,
    to: options.email,
    subject: options.subject,
    text: options.message,
    html: options.html,
  };

  const info = await transporter.sendMail(message);

  console.log("Message sent: %s", info.messageId);
  // Preview URL: nodemailer.getTestMessageUrl(info)
};

module.exports = sendEmail;
