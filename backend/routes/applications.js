const express = require('express');
const { body, validationResult } = require('express-validator');
const mongoose = require('mongoose');
const Application = require('../models/Application');
const { sendCredentialsEmail } = require('../utils/emailService');
const { getMockApplications } = require('../middleware/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Generate unique application ID
const generateApplicationId = (type) => {
  const timestamp = Date.now().toString().slice(-6);
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `${type.toUpperCase()}${timestamp}${random}`;
};

// @route   POST /api/applications/submit
// @desc    Submit new application (student or faculty)
// @access  Public
router.post('/submit', [
  body('type').isIn(['student', 'faculty']).withMessage('Invalid application type'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('phone').isMobilePhone().withMessage('Valid phone number is required'),
  body('whyFisat').isLength({ min: 50 }).withMessage('Why FISAT must be at least 50 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { type, email, phone, whyFisat, studentData, facultyData } = req.body;

    // Check if email already has a pending/approved application
    const existingApplication = await Application.findOne({
      email,
      status: { $in: ['pending', 'approved'] }
    });

    if (existingApplication) {
      return res.status(400).json({
        success: false,
        message: 'An application with this email already exists'
      });
    }

    // Generate unique application ID
    let applicationId;
    let attempts = 0;
    do {
      applicationId = generateApplicationId(type);
      const existing = await Application.findOne({ applicationId });
      if (!existing) break;
      attempts++;
    } while (attempts < 10);

    if (attempts >= 10) {
      return res.status(500).json({
        success: false,
        message: 'Failed to generate unique application ID'
      });
    }

    // Create application
    const applicationData = {
      applicationId,
      type,
      email,
      phone,
      whyFisat
    };

    if (type === 'student') {
      applicationData.studentData = studentData;
    } else {
      applicationData.facultyData = facultyData;
    }

    const application = new Application(applicationData);
    await application.save();

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully',
      data: {
        applicationId,
        type,
        status: 'pending',
        submittedAt: application.submittedAt
      }
    });

  } catch (error) {
    console.error('Submit application error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during application submission'
    });
  }
});

// @route   GET /api/applications/status/:applicationId
// @desc    Check application status
// @access  Public
router.get('/status/:applicationId', async (req, res) => {
  try {
    const { applicationId } = req.params;

    // Check if database is connected
    if (mongoose.connection.readyState !== 1) {
      // Return mock data when database is not available
      const mockApps = getMockApplications();
      const application = mockApps.find(app => app.applicationId === applicationId);
      
      if (!application) {
        return res.status(404).json({
          success: false,
          message: 'Application not found',
          mockMode: true
        });
      }

      return res.json({
        success: true,
        data: {
          application: {
            applicationId: application.applicationId,
            type: application.type,
            status: application.status,
            submittedAt: application.submittedAt,
            reviewedAt: application.reviewedAt,
            reviewedBy: 'Mock Admin',
            ...(application.status === 'approved' && application.credentials && {
              credentials: {
                username: application.credentials.username,
                hasPassword: true
              }
            })
          }
        },
        mockMode: true
      });
    }

    const application = await Application.findOne({ applicationId })
      .select('applicationId type status submittedAt reviewedAt credentials')
      .populate('reviewedBy', 'profile.name');

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    res.json({
      success: true,
      data: {
        application: {
          applicationId: application.applicationId,
          type: application.type,
          status: application.status,
          submittedAt: application.submittedAt,
          reviewedAt: application.reviewedAt,
          reviewedBy: application.reviewedBy?.profile?.name,
          ...(application.status === 'approved' && application.credentials && {
            credentials: {
              username: application.credentials.username,
              // Don't send password in status check for security
              hasPassword: !!application.credentials.password
            }
          })
        }
      }
    });

  } catch (error) {
    console.error('Check status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/applications/my-applications
// @desc    Get applications by email (for applicants to track their submissions)
// @access  Public (with email verification)
router.post('/my-applications', [
  body('email').isEmail().withMessage('Valid email is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { email } = req.body;

    // Check if database is connected
    if (mongoose.connection.readyState !== 1) {
      // Return mock data when database is not available
      const mockApps = getMockApplications({ email });
      return res.json({
        success: true,
        data: {
          applications: mockApps.map(app => ({
            applicationId: app.applicationId,
            type: app.type,
            status: app.status,
            submittedAt: app.submittedAt,
            reviewedAt: app.reviewedAt
          }))
        },
        mockMode: true
      });
    }

    const applications = await Application.find({ email })
      .select('applicationId type status submittedAt reviewedAt')
      .sort({ submittedAt: -1 });

    res.json({
      success: true,
      data: {
        applications
      }
    });

  } catch (error) {
    console.error('Get my applications error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/applications/my-latest
// @desc    Get latest application of current authenticated user by email
// @access  Private
router.get('/my-latest', authenticateToken, async (req, res) => {
  try {
    const email = req.user?.email;
    if (!email) {
      return res.status(400).json({ success: false, message: 'User email not available' });
    }

    const application = await Application.findOne({ email }).sort({ submittedAt: -1 });
    if (!application) {
      return res.status(404).json({ success: false, message: 'No application found for this user' });
    }

    res.json({
      success: true,
      data: { application }
    });
  } catch (error) {
    console.error('Get my latest application error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
