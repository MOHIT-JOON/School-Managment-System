/**
 * Applications Routes Module
 * Handles student applications for leave, events, and activities
 */

const express = require('express');
const router = express.Router();
const db = require('./database');

/**
 * Middleware to verify token and extract user info
 */
function verifyToken(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ success: false, error: 'Not authenticated' });
  }

  try {
    const decoded = Buffer.from(token, 'base64').toString('utf-8');
    const [userId, role, timestamp] = decoded.split(':');
    
    req.user = {
      id: parseInt(userId),
      role: role,
      timestamp: parseInt(timestamp)
    };
    
    next();
  } catch (error) {
    return res.status(401).json({ success: false, error: 'Invalid token' });
  }
}

/**
 * POST /applications - Submit new application
 */
router.post('/', verifyToken, (req, res) => {
  const { studentId, type, title, description, startDate, endDate } = req.body;

  // Student can only submit their own applications
  if (req.user.role === 'student' && req.user.id !== studentId) {
    return res.status(403).json({ success: false, error: 'Not authorized' });
  }

  if (!studentId || !type || !title || !description) {
    return res.status(400).json({ success: false, error: 'Missing required fields' });
  }

  db.submitApplication({ 
    studentId, 
    type, 
    title, 
    description,
    startDate: startDate || null,
    endDate: endDate || null
  }, (err) => {
    if (err) {
      return res.status(500).json({ success: false, error: err.message });
    }
    res.status(201).json({ 
      success: true, 
      message: 'Application submitted successfully. Please wait for admin approval.' 
    });
  });
});

/**
 * GET /applications/student/:studentId - Get student's applications
 */
router.get('/student/:studentId', verifyToken, (req, res) => {
  const studentId = req.params.studentId;

  // Student can only view their own applications
  if (req.user.role === 'student' && req.user.id !== parseInt(studentId)) {
    return res.status(403).json({ success: false, error: 'Not authorized' });
  }

  db.getStudentApplications(studentId, (err, applications) => {
    if (err) {
      return res.status(500).json({ success: false, error: err.message });
    }
    res.json({ success: true, data: applications || [] });
  });
});

/**
 * GET /applications/all - Get all applications (Admin only)
 */
router.get('/all', verifyToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ success: false, error: 'Admin access required' });
  }

  db.getAllApplications((err, applications) => {
    if (err) {
      return res.status(500).json({ success: false, error: err.message });
    }
    res.json({ success: true, data: applications || [] });
  });
});

/**
 * PUT /applications/:id - Update application status (Admin only)
 */
router.put('/:id', verifyToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ success: false, error: 'Admin access required' });
  }

  const { status } = req.body;
  const validStatuses = ['Approved', 'Rejected', 'Pending'];

  if (!status || !validStatuses.includes(status)) {
    return res.status(400).json({ success: false, error: 'Invalid status' });
  }

  db.updateApplicationStatus(req.params.id, status, (err) => {
    if (err) {
      return res.status(500).json({ success: false, error: err.message });
    }
    res.json({ success: true, message: `Application ${status.toLowerCase()}` });
  });
});

/**
 * GET /applications/:id - Get application details
 */
router.get('/:id', verifyToken, (req, res) => {
  db.getApplicationById(req.params.id, (err, application) => {
    if (err) {
      return res.status(500).json({ success: false, error: err.message });
    }

    if (!application) {
      return res.status(404).json({ success: false, error: 'Application not found' });
    }

    // Student can only view their own application
    if (req.user.role === 'student' && application.studentId !== req.user.id) {
      return res.status(403).json({ success: false, error: 'Not authorized' });
    }

    res.json({ success: true, data: application });
  });
});

module.exports = router;
