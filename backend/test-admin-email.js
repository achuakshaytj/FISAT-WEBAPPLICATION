require('dotenv').config();
const { sendApprovalEmail, testEmailConfig } = require('./services/emailService');

async function testAdminEmailService() {
  console.log('🔧 Testing FISAT Admin Email Service...');
  console.log('=====================================');
  
  // First test the email configuration
  console.log('1️⃣ Testing email configuration...');
  try {
    const configValid = await testEmailConfig();
    if (configValid) {
      console.log('✅ Email configuration is valid');
    } else {
      console.log('❌ Email configuration failed');
      return;
    }
  } catch (error) {
    console.error('❌ Configuration test failed:', error.message);
    return;
  }
  
  console.log('\n2️⃣ Sending test approval email...');
  
  // Test data for approval email
  const testApplicantData = {
    name: 'Alfred Francis',
    userType: 'student'
  };
  
  const testCredentials = {
    username: 'FIT2024001',
    password: 'FIT12345'
  };
  
  const testEmail = 'swaroopkrishnakr@gmail.com';
  
  console.log('📧 Recipient:', testEmail);
  console.log('👤 Name:', testApplicantData.name);
  console.log('🎓 Type:', testApplicantData.userType);
  console.log('🔑 Username:', testCredentials.username);
  console.log('🔒 Password:', testCredentials.password);
  console.log('');
  
  try {
    const result = await sendApprovalEmail(testEmail, testApplicantData, testCredentials);
    
    if (result.success) {
      console.log('✅ Approval email sent successfully!');
      console.log('📬 Message ID:', result.messageId);
      console.log('');
      console.log('🎉 Email Content Includes:');
      console.log('   • Professional FISAT branding');
      console.log('   • Congratulations message');
      console.log('   • Login credentials (username & password)');
      console.log('   • Security guidelines');
      console.log('   • Link to portal');
      console.log('   • Contact information');
      console.log('');
      console.log('🚀 The admin approval system is ready!');
      console.log('   Admins can now approve applications and');
      console.log('   users will automatically receive their credentials.');
      
    } else {
      console.error('❌ Failed to send approval email:', result.error);
    }
    
  } catch (error) {
    console.error('❌ Approval email test failed:', error.message);
    
    if (error.code === 'EAUTH') {
      console.log('\n🔧 Gmail Authentication Issue:');
      console.log('   The provided app password may be incorrect.');
      console.log('   Please verify:');
      console.log('   1. 2-Factor Authentication is enabled on Gmail');
      console.log('   2. App password is generated correctly');
      console.log('   3. EMAIL_PASS in .env matches the app password');
    }
  }
}

testAdminEmailService();
