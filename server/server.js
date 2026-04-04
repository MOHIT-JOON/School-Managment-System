/**
 * School Management System - Main Server
 * Express.js server for API and static file serving
 */

const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
const routes = require('./routes');
const authRoutes = require('./auth');
const applicationsRoutes = require('./applications');
const { getStatistics } = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Static files
app.use(express.static(path.join(__dirname, '../public')));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/students', routes);
app.use('/api/applications', applicationsRoutes);

// Public statistics endpoint for home page (no auth)
app.get('/api/public/statistics', (req, res) => {
  getStatistics((err, rows) => {
    if (err) {
      return res.status(500).json({ success: false, error: err.message });
    }
    res.json({ success: true, data: rows || [] });
  });
});

// Root route - redirect to login
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/login.html'));
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({ success: false, error: 'Internal server error' });
});

// Start server
app.listen(PORT, () => {
  console.log(`\n========================================`);
  console.log(`🎓 School Management System`);
  console.log(`========================================`);
  console.log(`Server is running on: http://localhost:${PORT}`);
  // administrator account must be created manually via API or
  // by running the database with CREATE_DEFAULT_ADMIN=true the
  // first time. No default login is provided for security.
  console.log(`\n Press Ctrl+C to stop the server`);
  console.log(`========================================\n`);
});
