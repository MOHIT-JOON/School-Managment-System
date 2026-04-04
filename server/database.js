/**
 * Database Module
 * Handles SQLite database initialization and operations
 */

const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const crypto = require('crypto');

// Database file path
const dbPath = path.join(__dirname, '../data/school.db');

// Create database connection
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Database connection error:', err.message);
  } else {
    console.log('Connected to SQLite database');
    initializeDatabase();
  }
});

/**
 * Initialize database tables
 */
function initializeDatabase() {
  // Create Users table
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      role TEXT DEFAULT 'student',
      studentId INTEGER,
      status TEXT DEFAULT 'Active',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(studentId) REFERENCES students(id)
    )
  `, (err) => {
    if (err) {
      console.error('Error creating users table:', err.message);
    } else {
      console.log('Users table initialized successfully');
      // Optionally create a default admin user if explicitly requested
      // set CREATE_DEFAULT_ADMIN=true in the environment to trigger
      if (process.env.CREATE_DEFAULT_ADMIN === 'true') {
        createDefaultAdmin();
      }
    }
  });

  // Create Students table
  db.run(`
    CREATE TABLE IF NOT EXISTS students (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      rollNumber TEXT UNIQUE NOT NULL,
      firstName TEXT NOT NULL,
      lastName TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      phoneNumber TEXT NOT NULL,
      fatherName TEXT NOT NULL,
      motherName TEXT NOT NULL,
      dateOfBirth DATE NOT NULL,
      gender TEXT NOT NULL,
      address TEXT NOT NULL,
      grade TEXT NOT NULL,
      enrollmentDate DATE NOT NULL,
      status TEXT DEFAULT 'Active',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) {
      console.error('Error creating students table:', err.message);
    } else {
      console.log('Students table initialized successfully');
    }
  });

  // Create Applications table
  db.run(`
    CREATE TABLE IF NOT EXISTS applications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      studentId INTEGER NOT NULL,
      type TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      startDate DATE,
      endDate DATE,
      status TEXT DEFAULT 'Pending',
      documentPath TEXT,
      submitted_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(studentId) REFERENCES students(id) ON DELETE CASCADE
    )
  `, (err) => {
    if (err) {
      console.error('Error creating applications table:', err.message);
    } else {
      console.log('Applications table initialized successfully');
    }
  });
}

/**
 * Create default admin user
 */
function createDefaultAdmin() {
  const username = 'admin';
  const password = hashPassword('admin123');
  const email = 'admin@school.com';

  const query = `SELECT * FROM users WHERE username = ?`;
  db.get(query, [username], (err, row) => {
    if (!row) {
      db.run(
        'INSERT INTO users (username, password, email, role, status) VALUES (?, ?, ?, ?, ?)',
        [username, password, email, 'admin', 'Active'],
        (err) => {
          if (!err) {
            console.log('✓ Default admin user created (username: admin, password: admin123)');
          }
        }
      );
    }
  });
}

/**
 * Hash password using SHA-256
 */
function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

/**
 * Get all students
 */
function getAllStudents(callback) {
  // include login info if available
  db.all(`
    SELECT s.*, u.id AS userId, u.username
    FROM students s
    LEFT JOIN users u ON s.id = u.studentId
    ORDER BY s.rollNumber ASC
  `, callback);
}

/**
 * Get student by ID
 */
function getStudentById(id, callback) {
  db.get('SELECT * FROM students WHERE id = ?', [id], callback);
}

/**
 * Add new student
 */
function addStudent(student, callback) {
  const {
    rollNumber, firstName, lastName, email, phoneNumber,
    fatherName, motherName, dateOfBirth, gender, address, grade, enrollmentDate
  } = student;

  db.run(
    `INSERT INTO students (rollNumber, firstName, lastName, email, phoneNumber, fatherName, motherName, dateOfBirth, gender, address, grade, enrollmentDate)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [rollNumber, firstName, lastName, email, phoneNumber, fatherName, motherName, dateOfBirth, gender, address, grade, enrollmentDate],
    callback
  );
}

/**
 * Update student
 */
function updateStudent(id, student, callback) {
  const {
    rollNumber, firstName, lastName, email, phoneNumber,
    fatherName, motherName, dateOfBirth, gender, address, grade, enrollmentDate, status
  } = student;

  db.run(
    `UPDATE students SET rollNumber=?, firstName=?, lastName=?, email=?, phoneNumber=?, fatherName=?, motherName=?, dateOfBirth=?, gender=?, address=?, grade=?, enrollmentDate=?, status=?, updated_at=CURRENT_TIMESTAMP WHERE id=?`,
    [rollNumber, firstName, lastName, email, phoneNumber, fatherName, motherName, dateOfBirth, gender, address, grade, enrollmentDate, status, id],
    callback
  );
}

/**
 * Delete student
 */
function deleteStudent(id, callback) {
  db.run('DELETE FROM students WHERE id = ?', [id], callback);
}

/**
 * Get student statistics
 */
function getStatistics(callback) {
  db.all(`
    SELECT 'Total Students' as label, COUNT(*) as value FROM students
    UNION ALL
    SELECT 
      'Active Students' as label, COUNT(*) as value FROM students WHERE status = 'Active'
    UNION ALL
    SELECT 
      'Inactive Students' as label, COUNT(*) as value FROM students WHERE status = 'Inactive'
    UNION ALL
    SELECT 
      grade as label, COUNT(*) as value FROM students GROUP BY grade
  `, callback);
}

/**
 * Authenticate user (Login)
 */
function authenticateUser(username, password, callback) {
  const hashedPassword = hashPassword(password);
  db.get(
    'SELECT id, username, email, role, studentId FROM users WHERE username = ? AND password = ? AND status = ?',
    [username, hashedPassword, 'Active'],
    callback
  );
}

/**
 * Get user by id
 */
function getUserById(id, callback) {
  db.get('SELECT * FROM users WHERE id = ?', [id], callback);
}

/**
 * Get user by username
 */
function getUserByUsername(username, callback) {
  db.get('SELECT * FROM users WHERE username = ?', [username], callback);
}

/**
 * Create new user account
 */
function createUserAccount(user, callback) {
  const { username, password, email, studentId, role = 'student' } = user;
  const hashedPassword = hashPassword(password);

  db.run(
    'INSERT INTO users (username, password, email, studentId, role, status) VALUES (?, ?, ?, ?, ?, ?)',
    [username, hashedPassword, email, studentId, role, 'Active'],
    callback
  );
}

/**
 * Get student applications
 */
function getStudentApplications(studentId, callback) {
  db.all(
    'SELECT * FROM applications WHERE studentId = ? ORDER BY submitted_date DESC',
    [studentId],
    callback
  );
}

/**
 * Submit new application
 */
function submitApplication(application, callback) {
  const { studentId, type, title, description, startDate, endDate } = application;

  db.run(
    `INSERT INTO applications (studentId, type, title, description, startDate, endDate, status)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [studentId, type, title, description, startDate, endDate, 'Pending'],
    callback
  );
}

/**
 * Get application by ID
 */
function getApplicationById(appId, callback) {
  db.get('SELECT * FROM applications WHERE id = ?', [appId], callback);
}

/**
 * Update application status (Admin only)
 */
function updateApplicationStatus(appId, status, callback) {
  db.run(
    'UPDATE applications SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
    [status, appId],
    callback
  );
}

/**
 * Get all applications (Admin view)
 */
function getAllApplications(callback) {
  db.all(`
    SELECT a.*, s.firstName, s.lastName, s.rollNumber, s.grade
    FROM applications a
    JOIN students s ON a.studentId = s.id
    ORDER BY a.submitted_date DESC
  `, callback);
}

/**
 * Get student details with user info
 */
function getStudentDetails(studentId, callback) {
  db.get(
    `SELECT s.*, u.username, u.email as userEmail
     FROM students s
     LEFT JOIN users u ON s.id = u.studentId
     WHERE s.id = ?`,
    [studentId],
    callback
  );
}

module.exports = {
  db,
  hashPassword,
  getAllStudents,
  getStudentById,
  addStudent,
  updateStudent,
  deleteStudent,
  getStatistics,
  authenticateUser,
  getUserById,
  getUserByUsername,
  createUserAccount,
  getStudentApplications,
  submitApplication,
  getApplicationById,
  updateApplicationStatus,
  getAllApplications,
  getStudentDetails
};
