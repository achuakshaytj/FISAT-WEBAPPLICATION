const express = require('express');
const mongoose = require('mongoose');
const Application = require('../models/Application');
const User = require('../models/User');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const { sendApprovalEmail, testEmailConfig } = require('../services/emailService');
const { getMockApplications, getMockStats } = require('../middleware/database');

const router = express.Router();

// Generate unique credentials
const generateUniqueCredentials = async (type) => {
  let username, password;
  let attempts = 0;
  const maxAttempts = 100;

  do {
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    const prefix = type === 'student' ? 'FIT' : 'FAC';
    
    username = `${prefix}${timestamp}${random}`;
    password = `${prefix}${Math.floor(Math.random() * 100000).toString().padStart(5, '0')}`;
    
    // Check if credentials already exist
    const existingUser = await User.findOne({
      $or: [{ username }, { 'credentials.password': password }]
    });
    
    const existingApplication = await Application.findOne({
      $or: [
        { 'credentials.username': username },
        { 'credentials.password': password }
      ]
    });
    
    if (!existingUser && !existingApplication) break;
    attempts++;
  } while (attempts < maxAttempts);

  if (attempts >= maxAttempts) {
    throw new Error('Failed to generate unique credentials');
  }

  return { username, password };
};

// @route   GET /api/admin/applications
// @desc    Get all applications with filtering
// @access  Private (Admin only)
router.get('/applications', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { status, type, page = 1, limit = 10, sort = '-submittedAt' } = req.query;
    
    // Build filter
    const filter = {};
    if (status) filter.status = status;
    if (type) filter.type = type;

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Get applications
    const applications = await Application.find(filter)
      .populate('reviewedBy', 'profile.name username')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

    // Get total count
    const total = await Application.countDocuments(filter);

    // Get statistics
    const stats = await Application.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const statusStats = {
      pending: 0,
      approved: 0,
      rejected: 0,
      shortlisted: 0
    };

    stats.forEach(stat => {
      statusStats[stat._id] = stat.count;
    });

    res.json({
      success: true,
      data: {
        applications,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / parseInt(limit)),
          total,
          limit: parseInt(limit)
        },
        statistics: statusStats
      }
    });

  } catch (error) {
    console.error('Get applications error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/admin/applications/:id
// @desc    Get single application details
// @access  Private (Admin only)
router.get('/applications/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const application = await Application.findById(req.params.id)
      .populate('reviewedBy', 'profile.name username');

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    res.json({
      success: true,
      data: { application }
    });

  } catch (error) {
    console.error('Get application error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   PUT /api/admin/applications/:id/approve
// @desc    Approve application and generate credentials
// @access  Private (Admin only)
router.put('/applications/:id/approve', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { reviewNotes } = req.body;

    const application = await Application.findById(req.params.id);
    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    if (application.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Application has already been reviewed'
      });
    }

    // Generate unique credentials
    const credentials = await generateUniqueCredentials(application.type);

    // Update application
    application.status = 'approved';
    application.reviewedBy = req.user._id;
    application.reviewedAt = new Date();
    application.reviewNotes = reviewNotes;
    application.credentials = {
      username: credentials.username,
      password: credentials.password,
      generatedAt: new Date()
    };

    await application.save();

    // Create user account
    const userData = {
      username: credentials.username,
      password: credentials.password,
      email: application.email,
      userType: application.type,
      profile: {
        name: application.type === 'student' 
          ? application.studentData.studentName 
          : application.facultyData.name,
        phone: application.phone
      }
    };

    // Add type-specific profile data
    if (application.type === 'student') {
      Object.assign(userData.profile, application.studentData);
    } else {
      Object.assign(userData.profile, application.facultyData);
    }

    const user = new User(userData);
    await user.save();

    // Send approval email with credentials
    let emailSent = false;
    try {
      const applicantData = {
        name: application.type === 'student' 
          ? application.studentData.studentName 
          : application.facultyData.name,
        userType: application.type
      };
      
      const emailResult = await sendApprovalEmail(application.email, applicantData, credentials);
      emailSent = emailResult.success;
      
      if (emailSent) {
        console.log(`Approval email sent to ${application.email}`);
      } else {
        console.error('Failed to send approval email:', emailResult.error);
      }
    } catch (emailError) {
      console.error('Email sending failed:', emailError);
      // Don't fail the approval if email fails
    }

    res.json({
      success: true,
      message: 'Application approved successfully',
      data: {
        applicationId: application.applicationId,
        credentials: {
          username: credentials.username,
          // Don't send password in response for security
        },
        emailSent
      }
    });

  } catch (error) {
    console.error('Approve application error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error during approval'
    });
  }
});

// @route   PUT /api/admin/applications/:id/reject
// @desc    Reject application
// @access  Private (Admin only)
router.put('/applications/:id/reject', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { reviewNotes } = req.body;

    const application = await Application.findById(req.params.id);
    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    if (application.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Application has already been reviewed'
      });
    }

    // Update application
    application.status = 'rejected';
    application.reviewedBy = req.user._id;
    application.reviewedAt = new Date();
    application.reviewNotes = reviewNotes;

    await application.save();

    res.json({
      success: true,
      message: 'Application rejected',
      data: {
        applicationId: application.applicationId,
        status: 'rejected'
      }
    });

  } catch (error) {
    console.error('Reject application error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   PUT /api/admin/applications/:id/shortlist
// @desc    Shortlist faculty application for interview
// @access  Private (Admin only)
router.put('/applications/:id/shortlist', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { reviewNotes } = req.body;

    const application = await Application.findById(req.params.id);
    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    if (application.type !== 'faculty') {
      return res.status(400).json({
        success: false,
        message: 'Only faculty applications can be shortlisted'
      });
    }

    if (application.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Application has already been reviewed'
      });
    }

    // Update application
    application.status = 'shortlisted';
    application.reviewedBy = req.user._id;
    application.reviewedAt = new Date();
    application.reviewNotes = reviewNotes;

    await application.save();

    res.json({
      success: true,
      message: 'Faculty shortlisted for interview',
      data: {
        applicationId: application.applicationId,
        status: 'shortlisted'
      }
    });

  } catch (error) {
    console.error('Shortlist application error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/admin/dashboard-stats
// @desc    Get dashboard statistics
// @access  Private (Admin only)
router.get('/dashboard-stats', authenticateToken, requireAdmin, async (req, res) => {
  try {
    // Check if database is connected
    if (mongoose.connection.readyState !== 1) {
      // Return mock stats when database is not available
      const { applicationStats, userStats } = getMockStats();
      const mockApps = getMockApplications();
      
      return res.json({
        success: true,
        data: {
          applicationStats,
          userStats,
          recentApplications: mockApps.slice(0, 5).map(app => ({
            applicationId: app.applicationId,
            type: app.type,
            status: app.status,
            submittedAt: app.submittedAt,
            applicantName: app.applicantName
          }))
        },
        mockMode: true
      });
    }

    // Application statistics
    const applicationStats = await Application.aggregate([
      {
        $group: {
          _id: { status: '$status', type: '$type' },
          count: { $sum: 1 }
        }
      }
    ]);

    // User statistics
    const userStats = await User.aggregate([
      {
        $group: {
          _id: '$userType',
          count: { $sum: 1 }
        }
      }
    ]);

    // Recent applications
    const recentApplications = await Application.find()
      .sort({ submittedAt: -1 })
      .limit(5)
      .select('applicationId type status submittedAt applicantName');

    res.json({
      success: true,
      data: {
        applicationStats,
        userStats,
        recentApplications
      }
    });

  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   POST /api/admin/test-email
// @desc    Test email configuration
// @access  Private (Admin only)
router.post('/test-email', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { testEmail } = req.body;
    
    if (!testEmail) {
      return res.status(400).json({
        success: false,
        message: 'Test email address is required'
      });
    }

    // Test email configuration
    const configValid = await testEmailConfig();
    if (!configValid) {
      return res.status(500).json({
        success: false,
        message: 'Email configuration is invalid. Please check EMAIL_USER and EMAIL_PASS in .env file'
      });
    }

    // Send test email
    const testCredentials = {
      username: 'TEST123456',
      password: 'TEST12345'
    };
    
    const testApplicantData = {
      name: 'Test User',
      userType: 'student'
    };

    const emailResult = await sendApprovalEmail(testEmail, testApplicantData, testCredentials);
    
    if (emailResult.success) {
      res.json({
        success: true,
        message: `Test email sent successfully to ${testEmail}`,
        messageId: emailResult.messageId
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Failed to send test email',
        error: emailResult.error
      });
    }

  } catch (error) {
    console.error('Test email error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error during email test'
    });
  }
});

module.exports = router;
