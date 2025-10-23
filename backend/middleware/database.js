const mongoose = require('mongoose');

// Check if MongoDB is connected
const checkDatabaseConnection = (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      success: false,
      message: 'Database not available - running in mock mode',
      mockMode: true
    });
  }
  next();
};

// Mock data for when database is not available
const mockApplications = [
  {
    _id: 'mock1',
    applicationId: 'STU202410001',
    type: 'student',
    status: 'pending',
    email: 'student@example.com',
    phone: '+91-9876543210',
    whyFisat: 'I want to join FISAT because it offers excellent engineering programs and has a great reputation in the industry.',
    studentData: {
      studentName: 'John Doe',
      fatherName: 'Robert Doe',
      motherName: 'Jane Doe',
      previousInstitution: 'ABC Higher Secondary School',
      educationStream: 'Science',
      cgpa: '9.2',
      preferredProgram: 'Computer Science Engineering'
    },
    submittedAt: new Date('2024-10-01'),
    applicantName: 'John Doe'
  },
  {
    _id: 'mock2',
    applicationId: 'FAC202410001',
    type: 'faculty',
    status: 'approved',
    email: 'faculty@example.com',
    phone: '+91-9876543211',
    whyFisat: 'I would like to contribute to FISAT\'s academic excellence and help shape the future of engineering education.',
    facultyData: {
      name: 'Dr. Sarah Smith',
      tenthSchoolName: 'XYZ School',
      tenthMarks: '95%',
      plusTwoSchoolName: 'ABC Higher Secondary',
      plusTwoStream: 'Science',
      plusTwoMarks: '92%',
      collegeName: 'DEF Engineering College',
      universityName: 'Kerala University',
      degreeName: 'B.Tech Computer Science',
      degreeCGPA: '8.5',
      pgCollegeName: 'GHI University',
      pgStream: 'M.Tech Software Engineering',
      pgCGPA: '9.0',
      preferredSubject: 'Computer Science'
    },
    submittedAt: new Date('2024-09-28'),
    reviewedAt: new Date('2024-10-05'),
    credentials: {
      username: 'FAC202410001',
      generatedAt: new Date('2024-10-05')
    },
    applicantName: 'Dr. Sarah Smith'
  }
];

const mockUsers = [
  {
    _id: 'admin1',
    username: 'admin',
    email: 'admin@fisat.ac.in',
    userType: 'admin',
    profile: {
      name: 'System Administrator'
    },
    isActive: true,
    createdAt: new Date('2024-01-01')
  }
];

// Mock data handlers
const getMockApplications = (filter = {}, options = {}) => {
  let filtered = [...mockApplications];
  
  // Apply filters
  if (filter.status) {
    filtered = filtered.filter(app => app.status === filter.status);
  }
  if (filter.type) {
    filtered = filtered.filter(app => app.type === filter.type);
  }
  if (filter.email) {
    filtered = filtered.filter(app => app.email === filter.email);
  }
  
  // Apply sorting
  if (options.sort) {
    const sortField = options.sort.replace('-', '');
    const sortOrder = options.sort.startsWith('-') ? -1 : 1;
    filtered.sort((a, b) => {
      const aVal = a[sortField];
      const bVal = b[sortField];
      if (aVal < bVal) return -1 * sortOrder;
      if (aVal > bVal) return 1 * sortOrder;
      return 0;
    });
  }
  
  // Apply pagination
  if (options.skip || options.limit) {
    const skip = options.skip || 0;
    const limit = options.limit || filtered.length;
    filtered = filtered.slice(skip, skip + limit);
  }
  
  return filtered;
};

const getMockStats = () => {
  const applicationStats = [
    { _id: { status: 'pending', type: 'student' }, count: 1 },
    { _id: { status: 'approved', type: 'faculty' }, count: 1 }
  ];
  
  const userStats = [
    { _id: 'admin', count: 1 },
    { _id: 'faculty', count: 1 }
  ];
  
  return { applicationStats, userStats };
};

module.exports = {
  checkDatabaseConnection,
  mockApplications,
  mockUsers,
  getMockApplications,
  getMockStats
};
