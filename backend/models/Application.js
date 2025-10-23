const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  applicationId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  type: {
    type: String,
    enum: ['student', 'faculty'],
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'shortlisted'],
    default: 'pending'
  },
  
  // Common fields
  email: {
    type: String,
    required: true,
    lowercase: true,
    trim: true
  },
  phone: {
    type: String,
    required: true,
    trim: true
  },
  whyFisat: {
    type: String,
    required: true,
    minlength: 50
  },
  
  // Student-specific fields
  studentData: {
    studentName: String,
    fatherName: String,
    motherName: String,
    previousInstitution: String,
    educationStream: String,
    cgpa: String,
    preferredProgram: String
  },
  
  // Faculty-specific fields
  facultyData: {
    name: String,
    tenthSchoolName: String,
    tenthMarks: String,
    plusTwoSchoolName: String,
    plusTwoStream: String,
    plusTwoMarks: String,
    collegeName: String,
    universityName: String,
    degreeName: String,
    degreeCGPA: String,
    pgCollegeName: String,
    pgStream: String,
    pgCGPA: String,
    preferredSubject: String
  },
  
  // Generated credentials (when approved)
  credentials: {
    username: String,
    password: String,
    generatedAt: Date
  },
  
  // Review information
  reviewedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  reviewedAt: Date,
  reviewNotes: String,
  
  // Timestamps
  submittedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index for faster queries
applicationSchema.index({ type: 1, status: 1 });
applicationSchema.index({ email: 1 });
applicationSchema.index({ submittedAt: -1 });

// Virtual for getting applicant name
applicationSchema.virtual('applicantName').get(function() {
  if (this.type === 'student') {
    return this.studentData?.studentName;
  } else if (this.type === 'faculty') {
    return this.facultyData?.name;
  }
  return 'Unknown';
});

// Ensure virtual fields are serialized
applicationSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Application', applicationSchema);
