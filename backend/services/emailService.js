const nodemailer = require('nodemailer');

// Email configuration
const createTransporter = () => {
  const port = parseInt(process.env.EMAIL_PORT || '587', 10);
  const secure = process.env.EMAIL_SECURE === 'true' || port === 465;

  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port,
    secure,
    auth: {
      user: process.env.EMAIL_USER || 'your-email@gmail.com',
      pass: process.env.EMAIL_PASS || 'your-app-password'
    }
  });
};

// Email templates
const getApprovalEmailTemplate = (applicantData, credentials) => {
  const { name, userType } = applicantData;
  const { username, password } = credentials;
  
  return {
    subject: `FISAT Application Approved - Your Account Details`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 8px 8px; }
          .credentials { background: white; padding: 20px; border-radius: 8px; border-left: 4px solid #667eea; margin: 20px 0; }
          .credential-item { margin: 10px 0; }
          .credential-label { font-weight: bold; color: #667eea; }
          .credential-value { font-family: monospace; background: #f0f0f0; padding: 5px 10px; border-radius: 4px; display: inline-block; }
          .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
          .button { background: #667eea; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; margin: 20px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎉 Application Approved!</h1>
            <p>Welcome to FISAT Portal</p>
          </div>
          <div class="content">
            <h2>Dear ${name},</h2>
            <p>Congratulations! Your application for <strong>${userType.charAt(0).toUpperCase() + userType.slice(1)}</strong> access to the FISAT Portal has been approved.</p>
            
            <div class="credentials">
              <h3>Your Account Details:</h3>
              <div class="credential-item">
                <span class="credential-label">Username:</span>
                <span class="credential-value">${username}</span>
              </div>
              <div class="credential-item">
                <span class="credential-label">Password:</span>
                <span class="credential-value">${password}</span>
              </div>
            </div>
            
            <p><strong>Important Security Notes:</strong></p>
            <ul>
              <li>Please change your password after your first login</li>
              <li>Keep your credentials secure and do not share them</li>
              <li>Use a strong, unique password for your account</li>
            </ul>
            
            <div style="text-align: center;">
              <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}" class="button">
                Login to FISAT Portal
              </a>
            </div>
            
            <p>If you have any questions or need assistance, please contact the admin team.</p>
            
            <div class="footer">
              <p>This is an automated message from FISAT Portal System</p>
              <p>© ${new Date().getFullYear()} FISAT - Federal Institute of Science and Technology</p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `
FISAT Application Approved

Dear ${name},

Congratulations! Your application for ${userType} access to the FISAT Portal has been approved.

Your Account Details:
Username: ${username}
Password: ${password}

Important Security Notes:
- Please change your password after your first login
- Keep your credentials secure and do not share them
- Use a strong, unique password for your account

You can login at: ${process.env.FRONTEND_URL || 'http://localhost:5173'}

If you have any questions or need assistance, please contact the admin team.

This is an automated message from FISAT Portal System
© ${new Date().getFullYear()} FISAT - Federal Institute of Science and Technology
    `
  };
};

// Send approval email
const sendApprovalEmail = async (applicantEmail, applicantData, credentials) => {
  try {
    const transporter = createTransporter();
    const emailTemplate = getApprovalEmailTemplate(applicantData, credentials);
    
    const mailOptions = {
      from: `"FISAT Portal" <${process.env.EMAIL_USER || 'noreply@fisat.ac.in'}>`,
      to: applicantEmail,
      subject: emailTemplate.subject,
      html: emailTemplate.html,
      text: emailTemplate.text
    };
    
    const result = await transporter.sendMail(mailOptions);
    console.log('Approval email sent successfully:', result.messageId);
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error('Failed to send approval email:', error);
    return { success: false, error: error.message };
  }
};

// Test email configuration
const testEmailConfig = async () => {
  try {
    const transporter = createTransporter();
    await transporter.verify();
    console.log('Email configuration is valid');
    return true;
  } catch (error) {
    console.error('Email configuration error:', error);
    return false;
  }
};

module.exports = {
  sendApprovalEmail,
  testEmailConfig
};
