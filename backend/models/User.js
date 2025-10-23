const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: 3,
    maxlength: 50
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  userType: {
    type: String,
    enum: ['admin', 'student', 'faculty'],
    required: true
  },
  profile: {
    name: {
      type: String,
      required: true,
      trim: true
    },
    phone: {
      type: String,
      trim: true
    },
    // Student-specific fields
    studentName: String,
    fatherName: String,
    motherName: String,
    previousInstitution: String,
    educationStream: String,
    cgpa: String,
    preferredProgram: String,
    
    // Faculty-specific fields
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
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  lastLogin: {
    type: Date
  }
}, {
  timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Remove password from JSON output
userSchema.methods.toJSON = function() {
  const user = this.toObject();
  delete user.password;
  return user;
};

module.exports = mongoose.model('User', userSchema);
