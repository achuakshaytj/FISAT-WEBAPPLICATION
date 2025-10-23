require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Application = require('./models/Application');

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/fisat_db');
    console.log('✅ Connected to MongoDB');
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    process.exit(1);
  }
};

// Fetch all users with detailed information
const fetchAllUsers = async () => {
  try {
    console.log('🔍 Fetching all users from MongoDB...\n');
    
    // Get all users
    const users = await User.find({}).sort({ createdAt: -1 });
    
    if (users.length === 0) {
      console.log('📭 No users found in the database');
      return;
    }
    
    console.log(`👥 Found ${users.length} users:\n`);
    console.log('=' .repeat(80));
    
    // Display each user
    users.forEach((user, index) => {
      console.log(`\n${index + 1}. USER DETAILS:`);
      console.log('─'.repeat(40));
      console.log(`🆔 ID: ${user._id}`);
      console.log(`👤 Username: ${user.username}`);
      console.log(`📧 Email: ${user.email}`);
      console.log(`🎭 User Type: ${user.userType}`);
      console.log(`📅 Created: ${user.createdAt ? user.createdAt.toLocaleString() : 'N/A'}`);
      console.log(`🔄 Updated: ${user.updatedAt ? user.updatedAt.toLocaleString() : 'N/A'}`);
      
      // Profile information
      if (user.profile) {
        console.log(`\n📋 PROFILE:`);
        console.log(`   Name: ${user.profile.name || 'N/A'}`);
        console.log(`   Phone: ${user.profile.phone || 'N/A'}`);
        
        // Student-specific profile data
        if (user.userType === 'student' && user.profile.studentName) {
          console.log(`   Student Name: ${user.profile.studentName}`);
          console.log(`   Preferred Program: ${user.profile.preferredProgram || 'N/A'}`);
          console.log(`   Academic Year: ${user.profile.academicYear || 'N/A'}`);
          console.log(`   Previous Institution: ${user.profile.previousInstitution || 'N/A'}`);
        }
        
        // Faculty-specific profile data
        if (user.userType === 'faculty' && user.profile.qualification) {
          console.log(`   Qualification: ${user.profile.qualification}`);
          console.log(`   Experience: ${user.profile.experience || 'N/A'}`);
          console.log(`   Preferred Subject: ${user.profile.preferredSubject || 'N/A'}`);
          console.log(`   Current Institution: ${user.profile.currentInstitution || 'N/A'}`);
        }
      }
      
      // Additional fields
      if (user.isActive !== undefined) {
        console.log(`🟢 Active: ${user.isActive ? 'Yes' : 'No'}`);
      }
      
      if (user.lastLogin) {
        console.log(`🕐 Last Login: ${user.lastLogin.toLocaleString()}`);
      }
      
      console.log('─'.repeat(40));
    });
    
    // Summary statistics
    console.log('\n📊 USER STATISTICS:');
    console.log('=' .repeat(40));
    
    const userTypes = users.reduce((acc, user) => {
      acc[user.userType] = (acc[user.userType] || 0) + 1;
      return acc;
    }, {});
    
    Object.entries(userTypes).forEach(([type, count]) => {
      console.log(`${type.charAt(0).toUpperCase() + type.slice(1)}s: ${count}`);
    });
    
    const activeUsers = users.filter(user => user.isActive !== false).length;
    console.log(`Active Users: ${activeUsers}`);
    console.log(`Total Users: ${users.length}`);
    
  } catch (error) {
    console.error('❌ Error fetching users:', error.message);
  }
};

// Fetch users with applications
const fetchUsersWithApplications = async () => {
  try {
    console.log('\n🔗 Fetching users with their applications...\n');
    
    // Get all applications
    const applications = await Application.find({}).sort({ submittedAt: -1 });
    
    if (applications.length === 0) {
      console.log('📭 No applications found');
      return;
    }
    
    console.log(`📋 Found ${applications.length} applications:\n`);
    console.log('=' .repeat(80));
    
    applications.forEach((app, index) => {
      console.log(`\n${index + 1}. APPLICATION:`);
      console.log('─'.repeat(40));
      console.log(`🆔 Application ID: ${app.applicationId}`);
      console.log(`📧 Email: ${app.email}`);
      console.log(`📱 Phone: ${app.phone}`);
      console.log(`🎭 Type: ${app.type}`);
      console.log(`📊 Status: ${app.status}`);
      console.log(`📅 Submitted: ${app.submittedAt ? app.submittedAt.toLocaleString() : 'N/A'}`);
      
      if (app.reviewedAt) {
        console.log(`✅ Reviewed: ${app.reviewedAt.toLocaleString()}`);
      }
      
      // Credentials if approved
      if (app.credentials) {
        console.log(`\n🔑 CREDENTIALS:`);
        console.log(`   Username: ${app.credentials.username}`);
        console.log(`   Generated: ${app.credentials.generatedAt ? app.credentials.generatedAt.toLocaleString() : 'N/A'}`);
      }
      
      // Application-specific data
      if (app.type === 'student' && app.studentData) {
        console.log(`\n👨‍🎓 STUDENT DATA:`);
        console.log(`   Name: ${app.studentData.studentName}`);
        console.log(`   Program: ${app.studentData.preferredProgram || 'N/A'}`);
        console.log(`   Academic Year: ${app.studentData.academicYear || 'N/A'}`);
      }
      
      if (app.type === 'faculty' && app.facultyData) {
        console.log(`\n👨‍🏫 FACULTY DATA:`);
        console.log(`   Name: ${app.facultyData.name}`);
        console.log(`   Qualification: ${app.facultyData.qualification || 'N/A'}`);
        console.log(`   Subject: ${app.facultyData.preferredSubject || 'N/A'}`);
      }
      
      console.log('─'.repeat(40));
    });
    
  } catch (error) {
    console.error('❌ Error fetching applications:', error.message);
  }
};

// Export users to JSON file
const exportUsersToJSON = async () => {
  try {
    const fs = require('fs');
    const users = await User.find({}).lean();
    const applications = await Application.find({}).lean();
    
    const exportData = {
      exportDate: new Date().toISOString(),
      totalUsers: users.length,
      totalApplications: applications.length,
      users: users,
      applications: applications
    };
    
    const filename = `fisat-users-export-${new Date().toISOString().split('T')[0]}.json`;
    fs.writeFileSync(filename, JSON.stringify(exportData, null, 2));
    
    console.log(`\n💾 Data exported to: ${filename}`);
    console.log(`📊 Exported ${users.length} users and ${applications.length} applications`);
    
  } catch (error) {
    console.error('❌ Export failed:', error.message);
  }
};

// Main function
const main = async () => {
  await connectDB();
  
  console.log('🚀 FISAT User Information Fetcher');
  console.log('=' .repeat(50));
  
  // Fetch all users
  await fetchAllUsers();
  
  // Fetch applications
  await fetchUsersWithApplications();
  
  // Export to JSON
  await exportUsersToJSON();
  
  // Close connection
  await mongoose.connection.close();
  console.log('\n✅ Database connection closed');
};

// Run the script
if (require.main === module) {
  main().catch(error => {
    console.error('❌ Script failed:', error.message);
    process.exit(1);
  });
}

module.exports = {
  fetchAllUsers,
  fetchUsersWithApplications,
  exportUsersToJSON
};
