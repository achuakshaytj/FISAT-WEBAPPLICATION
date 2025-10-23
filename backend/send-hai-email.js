require('dotenv').config();
const nodemailer = require('nodemailer');

async function sendHaiEmail() {
  console.log('📧 Sending "Hai" email to alfredfrancis0012@gmail.com...');
  
  try {
    // Create transporter
    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.EMAIL_PORT || '587', 10),
      secure: process.env.EMAIL_SECURE === 'true',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });

    // Verify connection
    await transporter.verify();
    console.log('✅ SMTP connection verified');

    // Email content
    const mailOptions = {
      from: `"FISAT Team" <${process.env.EMAIL_FROM || process.env.EMAIL_USER}>`,
      to: 'alfredfrancis0012@gmail.com',
      subject: 'Hai from FISAT! 👋',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 500px; margin: 0 auto; padding: 20px; }
                .header { background: linear-gradient(135deg, #4caf50 0%, #45a049 100%); color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
                .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 8px 8px; text-align: center; }
                .emoji { font-size: 3em; margin: 20px 0; }
                .footer { text-align: center; margin-top: 20px; color: #666; font-size: 14px; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>👋 Hai!</h1>
                    <p>Greetings from FISAT</p>
                </div>
                <div class="content">
                    <div class="emoji">🎉</div>
                    <h2>Hello Alfred!</h2>
                    <p>This is a friendly "Hai" message from the FISAT email system.</p>
                    <p>The email service is working perfectly! ✨</p>
                    <p><strong>Sent at:</strong> ${new Date().toLocaleString()}</p>
                </div>
                <div class="footer">
                    <p>Best regards,<br><strong>FISAT Development Team</strong></p>
                    <p>© ${new Date().getFullYear()} Federal Institute of Science And Technology</p>
                </div>
            </div>
        </body>
        </html>
      `,
      text: `
Hai Alfred!

This is a friendly greeting from the FISAT email system.
The email service is working perfectly!

Sent at: ${new Date().toLocaleString()}

Best regards,
FISAT Development Team
© ${new Date().getFullYear()} Federal Institute of Science And Technology
      `
    };

    // Send email
    const info = await transporter.sendMail(mailOptions);
    
    console.log('✅ "Hai" email sent successfully!');
    console.log('📬 Message ID:', info.messageId);
    console.log('📮 Sent to: alfredfrancis0012@gmail.com');
    console.log('🎉 Email delivered!');

  } catch (error) {
    console.error('❌ Failed to send "Hai" email:', error.message);
    
    if (error.code === 'EAUTH') {
      console.log('\n🔧 Authentication failed - please check Gmail app password');
    } else if (error.code === 'ECONNREFUSED') {
      console.log('\n🔧 Connection refused - please check internet connection');
    }
  }
}

sendHaiEmail();
