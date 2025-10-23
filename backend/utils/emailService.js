const nodemailer = require('nodemailer');

// Create email transporter
const createTransporter = () => {
  const port = parseInt(process.env.EMAIL_PORT || '587', 10);
  const secure = process.env.EMAIL_SECURE === 'true' || port === 465;

  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port,
    secure,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
   
    // Optionally add TLS config in dev if needed:
    // , tls: { rejectUnauthorized: false }
  });

  return transporter;
};

  
 console.log(process.env.EMAIL_USER);

 console.log(process.env.EMAIL_PASS);

const verifySmtp = async (transporter) => {
  try {
    await transporter.verify();
    console.log('✅ SMTP verified: connection is ready to send emails');
  } catch (e) {
    console.error('❌ SMTP verification failed:', {
      name: e?.name,
      code: e?.code,
      command: e?.command,
      response: e?.response
    });
    throw e;
  }
};

// Send credentials email to approved students/faculty
const sendCredentialsEmail = async (application, credentials) => {
  try {
    const transporter = createTransporter();
    await verifySmtp(transporter);
    
    const isStudent = application.type === 'student';
    const applicantName = isStudent 
      ? application.studentData.studentName 
      : application.facultyData.name;
    
    const subject = 'Welcome to FISAT family';

    const htmlContent = isStudent 
      ? generateStudentWelcomeEmail(application, credentials, applicantName)
      : generateFacultyWelcomeEmail(application, credentials, applicantName);

    const mailOptions = {
      from: `"FISAT Admissions" <${process.env.EMAIL_FROM}>`,
      to: application.email,
      subject: subject,
      html: htmlContent
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email sent successfully:', {
      messageId: info?.messageId,
      accepted: info?.accepted,
      rejected: info?.rejected
    });
    
    return {
      success: true,
      messageId: info.messageId
    };

  } catch (error) {
    console.error('❌ Email sending failed:', error);
    throw error;
  }
};

// Generate student welcome email HTML
const generateStudentWelcomeEmail = (application, credentials, studentName) => {
  return `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Welcome to FISAT</title>
        <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .credentials { background: #e8f5e8; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #4caf50; }
            .button { display: inline-block; background: #4caf50; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
            .warning { background: #fff3cd; padding: 15px; border-radius: 5px; border-left: 4px solid #ffc107; margin: 20px 0; }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>🎉 Congratulations ${studentName}!</h1>
                <p>Your admission to FISAT has been approved</p>
            </div>
            
            <div class="content">
                <p>Dear ${studentName},</p>
                
                <p>We are delighted to inform you that your application for admission to <strong>${application.studentData.preferredProgram}</strong> at Federal Institute of Science And Technology (FISAT) has been <strong>approved</strong>!</p>
                
                <div class="credentials">
                    <h3>🔐 Your Login Credentials</h3>
                    <p><strong>Username:</strong> <code>${credentials.username}</code></p>
                    <p><strong>Password:</strong> <code>${credentials.password}</code></p>
                    <p><small>Application ID: ${application.applicationId}</small></p>
                </div>
                
                <div class="warning">
                    <h4>⚠️ Important Security Notice</h4>
                    <ul>
                        <li>Keep these credentials secure and confidential</li>
                        <li>Do not share your login details with anyone</li>
                        <li>Change your password after first login</li>
                        <li>Contact IT support if you suspect any unauthorized access</li>
                    </ul>
                </div>
                
                <h3>📋 Next Steps</h3>
                <ol>
                    <li><strong>Login to Student Portal:</strong> Use your credentials to access the student portal</li>
                    <li><strong>Complete Enrollment:</strong> Fill out all required enrollment forms within 7 days</li>
                    <li><strong>Document Verification:</strong> Upload required documents for verification</li>
                    <li><strong>Fee Payment:</strong> Complete your semester fee payment</li>
                    <li><strong>Orientation:</strong> Attend the mandatory orientation program</li>
                </ol>
                
                <a href="${process.env.FRONTEND_URL}/student-portal" class="button">Access Student Portal</a>
                
                <h3>📞 Need Help?</h3>
                <p>If you have any questions or need assistance:</p>
                <ul>
                    <li><strong>Admissions Office:</strong> admissions@fisat.ac.in</li>
                    <li><strong>IT Support:</strong> support@fisat.ac.in</li>
                    <li><strong>Phone:</strong> +91-484-2860100</li>
                </ul>
                
                <p>Welcome to the FISAT family! We look forward to seeing you on campus.</p>
                
                <p>Best regards,<br>
                <strong>FISAT Admissions Team</strong><br>
                Federal Institute of Science And Technology</p>
            </div>
            
            <div class="footer">
                <p>This is an automated email. Please do not reply to this message.</p>
                <p>© ${new Date().getFullYear()} Federal Institute of Science And Technology. All rights reserved.</p>
            </div>
        </div>
    </body>
    </html>
  `;
};

// Generate faculty welcome email HTML
const generateFacultyWelcomeEmail = (application, credentials, facultyName) => {
  return `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Welcome to FISAT Faculty</title>
        <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #4caf50 0%, #45a049 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .credentials { background: #e8f5e8; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #4caf50; }
            .button { display: inline-block; background: #4caf50; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>🎓 Welcome to FISAT Faculty!</h1>
                <p>Your faculty application has been approved</p>
            </div>
            
            <div class="content">
                <p>Dear ${facultyName},</p>
                
                <p>Congratulations! Your application to join the faculty at Federal Institute of Science And Technology (FISAT) has been <strong>approved</strong>.</p>
                
                <div class="credentials">
                    <h3>🔐 Your Faculty Login Credentials</h3>
                    <p><strong>Username:</strong> <code>${credentials.username}</code></p>
                    <p><strong>Password:</strong> <code>${credentials.password}</code></p>
                    <p><strong>Preferred Subject:</strong> ${application.facultyData.preferredSubject}</p>
                    <p><small>Application ID: ${application.applicationId}</small></p>
                </div>
                
                <h3>📋 Next Steps</h3>
                <ol>
                    <li><strong>Login to Faculty Portal:</strong> Access your faculty dashboard</li>
                    <li><strong>Complete Profile:</strong> Update your complete faculty profile</li>
                    <li><strong>Document Submission:</strong> Submit all required documents</li>
                    <li><strong>Orientation:</strong> Attend faculty orientation program</li>
                </ol>
                
                <a href="${process.env.FRONTEND_URL}/faculty-dashboard" class="button">Access Faculty Portal</a>
                
                <p>We are excited to have you join our academic team!</p>
                
                <p>Best regards,<br>
                <strong>FISAT HR Department</strong></p>
            </div>
            
            <div class="footer">
                <p>© ${new Date().getFullYear()} Federal Institute of Science And Technology. All rights reserved.</p>
            </div>
        </div>
    </body>
    </html>
  `;
};

// Send application status update email
const sendStatusUpdateEmail = async (application, status, notes = '') => {
  try {
    const transporter = createTransporter();
    
    const applicantName = application.type === 'student' 
      ? application.studentData.studentName 
      : application.facultyData.name;

    const subject = `Application Status Update - ${application.applicationId}`;
    
    const mailOptions = {
      from: `"FISAT Admissions" <${process.env.EMAIL_FROM}>`,
      to: application.email,
      subject: subject,
      html: `
        <h2>Application Status Update</h2>
        <p>Dear ${applicantName},</p>
        <p>Your application (ID: ${application.applicationId}) status has been updated to: <strong>${status.toUpperCase()}</strong></p>
        ${notes ? `<p><strong>Notes:</strong> ${notes}</p>` : ''}
        <p>Best regards,<br>FISAT Admissions Team</p>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log('✅ Status update email sent');

  } catch (error) {
    console.error('❌ Status update email failed:', error);
    throw error;
  }
};

// Send test email
const sendTestEmail = async (testEmail = 'alfredfrancis0012@gmail.com') => {
  try {
    const transporter = createTransporter();
    await verifySmtp(transporter);
    
    const mailOptions = {
      from: `"FISAT Test" <${process.env.EMAIL_FROM}>`,
      to: testEmail,
      subject: 'FISAT Email Service Test - Approval System Ready',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>FISAT Email Test</title>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: linear-gradient(135deg, #4caf50 0%, #45a049 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
                .success { background: #d4edda; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #28a745; }
                .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>✅ FISAT Email Service Test</h1>
                    <p>Email system is working perfectly!</p>
                </div>
                
                <div class="content">
                    <p>Hello,</p>
                    
                    <p>This is a test email to confirm that the FISAT email approval system is working correctly.</p>
                    
                    <div class="success">
                        <h3>🎉 Test Results</h3>
                        <ul>
                            <li>✅ SMTP Connection: Successful</li>
                            <li>✅ Email Authentication: Working</li>
                            <li>✅ Template Rendering: Perfect</li>
                            <li>✅ Approval Email System: Ready</li>
                        </ul>
                    </div>
                    
                    <h3>📧 What happens when applications are approved:</h3>
                    <ol>
                        <li>System generates unique username and password</li>
                        <li>Beautiful welcome email is sent with credentials</li>
                        <li>User receives login details securely</li>
                        <li>Email includes next steps and important information</li>
                    </ol>
                    
                    <p><strong>Test sent at:</strong> ${new Date().toLocaleString()}</p>
                    
                    <p>Best regards,<br>
                    <strong>FISAT Development Team</strong><br>
                    Federal Institute of Science And Technology</p>
                </div>
                
                <div class="footer">
                    <p>This is a test email from the FISAT approval system.</p>
                    <p>© ${new Date().getFullYear()} Federal Institute of Science And Technology. All rights reserved.</p>
                </div>
            </div>
        </body>
        </html>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Test email sent successfully:', {
      messageId: info?.messageId,
      accepted: info?.accepted,
      rejected: info?.rejected,
      to: testEmail
    });
    
    return {
      success: true,
      messageId: info.messageId,
      recipient: testEmail
    };

  } catch (error) {
    console.error('❌ Test email failed:', error);
    throw error;
  }
};

module.exports = {
  sendCredentialsEmail,
  sendStatusUpdateEmail,
  sendTestEmail
};
