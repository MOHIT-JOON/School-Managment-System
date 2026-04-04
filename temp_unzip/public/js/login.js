/**
 * Login Page JavaScript
 * Handles user authentication and navigation
 */

/**
 * Show admin login screen
 */
function showAdminLogin() {
  switchScreen('adminLoginScreen');
}

/**
 * Show student login screen
 */
function showStudentLogin() {
  switchScreen('studentLoginScreen');
}

/**
 * Back to selection screen
 */
function backToSelection() {
  switchScreen('selectionScreen');
}

/**
 * Switch between screens
 */
function switchScreen(screenId) {
  const screens = document.querySelectorAll('.screen');
  screens.forEach(screen => screen.classList.remove('active'));
  document.getElementById(screenId).classList.add('active');
}

/**
 * Handle admin login
 */
function handleAdminLogin(event) {
  event.preventDefault();

  const username = document.getElementById('adminUsername').value;
  const password = document.getElementById('adminPassword').value;

  if (!username || !password) {
    showAlert('Please enter both username and password', 'error');
    return;
  }

  performLogin(username, password, 'admin');
}

/**
 * Handle student login
 */
function handleStudentLogin(event) {
  event.preventDefault();

  const username = document.getElementById('studentUsername').value;
  const password = document.getElementById('studentPassword').value;

  if (!username || !password) {
    showAlert('Please enter both username and password', 'error');
    return;
  }

  performLogin(username, password, 'student');
}

/**
 * Perform login request
 */
function performLogin(username, password, role) {
  const loginBtn = event.target.querySelector('button[type="submit"]');
  loginBtn.classList.add('loading');
  loginBtn.disabled = true;

  fetch('/api/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ username, password })
  })
    .then(response => response.json())
    .then(data => {
      if (data.success) {
        if (data.user.role === 'admin') {
          // Store admin session
          localStorage.setItem('authToken', data.token);
          localStorage.setItem('user', JSON.stringify(data.user));
          showAlert('Welcome Admin! Redirecting...', 'success');
          setTimeout(() => {
            window.location.href = '/admin-dashboard.html';
          }, 1500);
        } else if (data.user.role === 'student') {
          // Store student session
          localStorage.setItem('authToken', data.token);
          localStorage.setItem('user', JSON.stringify(data.user));
          showAlert('Welcome Student! Redirecting...', 'success');
          setTimeout(() => {
            window.location.href = '/student-dashboard.html';
          }, 1500);
        }
      } else {
        showAlert(data.error || 'Login failed', 'error');
        loginBtn.classList.remove('loading');
        loginBtn.disabled = false;
      }
    })
    .catch(error => {
      console.error('Login error:', error);
      showAlert('Connection error. Please try again.', 'error');
      loginBtn.classList.remove('loading');
      loginBtn.disabled = false;
    });
}

/**
 * Show alert message
 */
function showAlert(message, type) {
  const alert = document.getElementById('alertMessage');
  alert.textContent = message;
  alert.className = `alert ${type}`;
  alert.style.display = 'block';

  // Auto-hide after 5 seconds
  setTimeout(() => {
    alert.style.display = 'none';
  }, 5000);
}

/**
 * Initialize page
 */
document.addEventListener('DOMContentLoaded', () => {
  // Check if already logged in
  const token = localStorage.getItem('authToken');
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  if (token && user) {
    if (user.role === 'admin') {
      window.location.href = '/admin-dashboard.html';
    } else if (user.role === 'student') {
      window.location.href = '/student-dashboard.html';
    }
  }
  
  // If a role hash is provided in the URL, open the corresponding login screen
  const hash = window.location.hash.replace('#', '').toLowerCase();
  if (hash === 'admin') showAdminLogin();
  if (hash === 'student') showStudentLogin();
});

/**
 * Logout function
 */
function logout() {
  localStorage.removeItem('authToken');
  localStorage.removeItem('user');
  window.location.href = '/login.html';
}
