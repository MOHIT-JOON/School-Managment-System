/**
 * Authentication Routes Module
 * Handles login, logout, and user registration
 */

const express = require('express');
const router = express.Router();
const db = require('./database');

/**
 * POST /auth/login - Authenticate user
 */
router.post('/login', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ success: false, error: 'Username and password are required' });
  }

  db.authenticateUser(username, password, (err, user) => {
    if (err) {
      return res.status(500).json({ success: false, error: err.message });
    }

    if (!user) {
      return res.status(401).json({ success: false, error: 'Invalid username or password' });
    }

    // Create session token (use numeric id/string)
    const token = Buffer.from(`${user.id}:${user.role}:${Date.now()}`).toString('base64');

    res.json({
      success: true,
      message: 'Login successful',
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        studentId: user.studentId
      },
      token: token
    });
  });
});

/**
 * POST /auth/register - Register new student account
 */
router.post('/register', (req, res) => {
  const { username, password, email, studentId, role } = req.body;

  if (!username || !password || !email || !studentId) {
    return res.status(400).json({ success: false, error: 'All fields are required' });
  }

  if (password.length < 6) {
    return res.status(400).json({ success: false, error: 'Password must be at least 6 characters' });
  }

  const isAdminRequest = role === 'admin';

  // verify that an admin can only be created if none exist
  const checkAdminCondition = (cb) => {
    if (!isAdminRequest) return cb(null, true);
    // look for existing admin users
    db.get('SELECT COUNT(*) as count FROM users WHERE role = ?', ['admin'], (err, row) => {
      if (err) return cb(err);
      if (row && row.count > 0) {
        return cb(new Error('Admin account already exists'));
      }
      cb(null, true);
    });
  };

  // Check if username exists
  db.getUserByUsername(username, (err, user) => {
    if (err) {
      return res.status(500).json({ success: false, error: err.message });
    }

    if (user) {
      return res.status(400).json({ success: false, error: 'Username already exists' });
    }

    checkAdminCondition((err) => {
      if (err) {
        return res.status(400).json({ success: false, error: err.message });
      }

      // Create new user account (role defaults to 'student' if not provided)
      db.createUserAccount({ username, password, email, studentId, role }, (err) => {
        if (err) {
          if (err.message.includes('UNIQUE')) {
            return res.status(400).json({ success: false, error: 'Email already registered' });
          }
          return res.status(500).json({ success: false, error: err.message });
        }

        res.status(201).json({ 
          success: true, 
          message: 'Account created successfully. Please login with your credentials.' 
        });
      });
    });
  });
});

/**
 * POST /auth/create-student - Admin creates student login
 */
router.post('/create-student', (req, res) => {
  // expect token authorization header and verify admin in middleware
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ success: false, error: 'Not authenticated' });
  try {
    const decoded = Buffer.from(token, 'base64').toString('utf-8');
    const [userId, role] = decoded.split(':');
    if (role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Admin access required' });
    }
  } catch (err) {
    return res.status(401).json({ success: false, error: 'Invalid token' });
  }

  const { username, password, email, studentId } = req.body;
  if (!username || !password || !email || !studentId) {
    return res.status(400).json({ success: false, error: 'All fields are required' });
  }
  if (password.length < 6) {
    return res.status(400).json({ success: false, error: 'Password must be at least 6 characters' });
  }

  db.getUserByUsername(username, (err, user) => {
    if (err) return res.status(500).json({ success: false, error: err.message });
    if (user) return res.status(400).json({ success: false, error: 'Username already exists' });

    db.createUserAccount({ username, password, email, studentId }, (err) => {
      if (err) {
        if (err.message.includes('UNIQUE')) {
          return res.status(400).json({ success: false, error: 'Email or roll already registered' });
        }
        return res.status(500).json({ success: false, error: err.message });
      }
      res.status(201).json({ success: true, message: 'Student login created successfully' });
    });
  });
});

/**
 * POST /auth/logout - Logout user (client-side token invalidation)
 */
router.post('/logout', (req, res) => {
  // Token invalidation is handled on client side
  res.json({ success: true, message: 'Logout successful' });
});

module.exports = router;
