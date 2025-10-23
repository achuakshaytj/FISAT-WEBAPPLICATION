require('dotenv').config();
const { sendCredentialsEmail } = require('./utils/emailService');

// Demo data for testing approval email
const demoStudentApplication = {
  type: 'student',
  applicationId: 'FISAT2024STU001',
  email: 'alfredfrancis0012@gmail.com',
  studentData: {
    studentName: 'Alfred Francis',
    preferredProgram: 'B.Tech Computer Science Engineering'
  }
};

const demoCredentials = {
  username: 'alfred.francis2024',
  password: 'TempPass@123'
};

async function demoApprovalEmail() {
  console.log('🎓 FISAT Approval Email Demo');
  console.log('==============================');
  console.log('📧 Sending approval email to:', demoStudentApplication.email);
  console.log('👤 Student Name:', demoStudentApplication.studentData.studentName);
  console.log('📚 Program:', demoStudentApplication.studentData.preferredProgram);
  console.log('🔑 Username:', demoCredentials.username);
  console.log('🔒 Password:', demoCredentials.password);
  console.log('');
  
  try {
    const result = await sendCredentialsEmail(demoStudentApplication, demoCredentials);
    console.log('✅ Approval email sent successfully!');
    console.log('📬 Message ID:', result.messageId);
    console.log('');
    console.log('🎉 The student will receive:');
    console.log('   • Beautiful welcome email with FISAT branding');
    console.log('   • Login credentials (username & password)');
    console.log('   • Next steps for enrollment');
    console.log('   • Contact information for support');
    console.log('   • Security guidelines');
    
  } catch (error) {
    console.error('❌ Approval email failed:', error.message);
    
    if (error.code === 'EAUTH') {
      console.log('\n🔧 Gmail Authentication Issue:');
      console.log('   1. Enable 2-Factor Authentication on Gmail');
      console.log('   2. Generate App Password:');
      console.log('      • Go to: https://myaccount.google.com/apppasswords');
      console.log('      • Select "Mail" and "Other (custom name)"');
      console.log('      • Enter "FISAT Application" as name');
      console.log('      • Copy the 16-character app password');
      console.log('      • Update EMAIL_PASS in .env file');
      console.log('');
      console.log('   3. Alternative: Use OAuth2 for production');
    }
  }
}

demoApprovalEmail();
