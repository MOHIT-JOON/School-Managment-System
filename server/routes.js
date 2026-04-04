/**
 * API Routes Module
 * Defines all API endpoints for student management
 */

const express = require('express');
const router = express.Router();
const {
  getAllStudents,
  getStudentById,
  addStudent,
  updateStudent,
  deleteStudent,
  getStatistics,
  getStudentDetails
} = require('./database');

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
    
    // object id string is preserved as-is
    req.user = {
      id: userId,
      role: role,
      timestamp: parseInt(timestamp)
    };

    // always load the user record so we can attach studentId if present
    const { getUserById } = require('./database');
    getUserById(req.user.id, (err, user) => {
      if (err) {
        return res.status(500).json({ success: false, error: err.message });
      }
      if (!user) {
        // no corresponding user record; treat as invalid token
        return res.status(401).json({ success: false, error: 'Invalid token' });
      }
      req.user.studentId = user.studentId; // may be undefined for admin
      next();
    });
  } catch (error) {
    return res.status(401).json({ success: false, error: 'Invalid token' });
  }
}

/**
 * Middleware to check if user is admin
 */
function requireAdmin(req, res, next) {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ success: false, error: 'Admin access required' });
  }
  next();
}

/**
 * GET /api/students - Get all students (Admin only)
 */
router.get('/students', verifyToken, requireAdmin, (req, res) => {
  getAllStudents((err, rows) => {
    if (err) {
      return res.status(500).json({ success: false, error: err.message });
    }
    res.json({ success: true, data: rows || [] });
  });
});

/**
 * GET /api/students/:id - Get student by ID
 */
router.get('/students/:id', verifyToken, (req, res) => {
  // Student can only view their own details or admin can view any
  if (req.user.role === 'student') {
    const requestedId = req.params.id;
    if (req.user.studentId && req.user.studentId.toString() !== requestedId.toString()) {
      return res.status(403).json({ success: false, error: 'Not authorized' });
    }
  }

  getStudentDetails(req.params.id, (err, row) => {
    if (err) {
      return res.status(500).json({ success: false, error: err.message });
    }
    if (!row) {
      return res.status(404).json({ success: false, error: 'Student not found' });
    }
    res.json({ success: true, data: row });
  });
});

/**
 * POST /api/students - Add new student (Admin only)
 */
router.post('/students', verifyToken, requireAdmin, (req, res) => {
  const student = req.body;

  // Validation
  if (!student.rollNumber || !student.firstName || !student.lastName || !student.email) {
    return res.status(400).json({ success: false, error: 'Missing required fields' });
  }

  addStudent(student, (err) => {
    if (err) {
      // Handle duplicate email or roll number
      if (err.message.includes('UNIQUE')) {
        return res.status(400).json({ success: false, error: 'Roll number or email already exists' });
      }
      return res.status(500).json({ success: false, error: err.message });
    }
    res.status(201).json({ success: true, message: 'Student added successfully' });
  });
});

/**
 * PUT /api/students/:id - Update student (Admin only)
 */
router.put('/students/:id', verifyToken, requireAdmin, (req, res) => {
  const student = req.body;

  // Validation
  if (!student.rollNumber || !student.firstName || !student.lastName || !student.email) {
    return res.status(400).json({ success: false, error: 'Missing required fields' });
  }

  updateStudent(req.params.id, student, (err) => {
    if (err) {
      if (err.message.includes('UNIQUE')) {
        return res.status(400).json({ success: false, error: 'Roll number or email already exists' });
      }
      return res.status(500).json({ success: false, error: err.message });
    }
    res.json({ success: true, message: 'Student updated successfully' });
  });
});

/**
 * DELETE /api/students/:id - Delete student (Admin only)
 */
router.delete('/students/:id', verifyToken, requireAdmin, (req, res) => {
  deleteStudent(req.params.id, (err) => {
    if (err) {
      return res.status(500).json({ success: false, error: err.message });
    }
    res.json({ success: true, message: 'Student deleted successfully' });
  });
});

/**
 * GET /api/statistics - Get system statistics (Admin only)
 */
router.get('/statistics', verifyToken, requireAdmin, (req, res) => {
  getStatistics((err, rows) => {
    if (err) {
      return res.status(500).json({ success: false, error: err.message });
    }
    res.json({ success: true, data: rows || [] });
  });
});

module.exports = router;
