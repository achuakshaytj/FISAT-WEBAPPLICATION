require('dotenv').config();
const { sendTestEmail } = require('./utils/emailService');

async function testEmailService() {
  console.log('🚀 Testing FISAT Email Service...');
  console.log('📧 Sending test email to: alfredfrancis0012@gmail.com');
  
  try {
    const result = await sendTestEmail('alfredfrancis0012@gmail.com');
    console.log('✅ Email test completed successfully!');
    console.log('📬 Message ID:', result.messageId);
    console.log('📮 Sent to:', result.recipient);
    console.log('\n🎉 The email approval system is ready to use!');
    
  } catch (error) {
    console.error('❌ Email test failed:', error.message);
    console.error('\n🔧 Please check:');
    console.error('   - Email credentials in .env file');
    console.error('   - Internet connection');
    console.error('   - Gmail app password is correct');
  }
}

testEmailService();
