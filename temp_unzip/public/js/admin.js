/**
 * Admin Dashboard JavaScript
 * Handles admin operations for student and application management
 */

let students = [];
let applications = [];
let allApplications = [];
let editingStudentId = null;
let deleteStudentId = null;
let currentApplicationId = null;
let authToken = null;
let currentUser = null;

/**
 * Initialize the application on page load
 */
document.addEventListener('DOMContentLoaded', () => {
  // Check authentication
  const token = localStorage.getItem('authToken');
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  if (!token || !user || user.role !== 'admin') {
    window.location.href = '/login.html';
    return;
  }

  authToken = token;
  currentUser = user;
  
  displayUserInfo();
  loadStatistics();
  loadStudents();
  loadApplications();
  setupFormValidation();
});

/**
 * Display user information on dashboard
 */
function displayUserInfo() {
  const userInfoDiv = document.getElementById('userInfo');
  if (userInfoDiv) {
    userInfoDiv.innerHTML = `
      <div class="user-info-badge">
        <span>👤 Logged in as: <strong>${currentUser.username}</strong></span>
      </div>
    `;
  }
}

/**
 * Show specific section
 */
function showSection(sectionName) {
  const sections = document.querySelectorAll('.section');
  sections.forEach(section => section.classList.remove('active'));
  document.getElementById(sectionName + '-section').classList.add('active');

  const navBtns = document.querySelectorAll('.nav-btn:not(.logout-btn)');
  navBtns.forEach(btn => btn.classList.remove('active'));
  event.target.classList.add('active');

  if (sectionName === 'students') {
    loadStudents();
  } else if (sectionName === 'applications') {
    loadApplications();
  } else {
    loadStatistics();
  }
}

/**
 * Load statistics from API
 */
function loadStatistics() {
  fetch('/api/students/statistics', {
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  })
    .then(response => response.json())
    .then(data => {
      if (data.success) {
        displayStatistics(data.data);
      } else if (data.error && data.error.includes('Not authenticated')) {
        window.location.href = '/login.html';
      }
    })
    .catch(error => console.error('Error loading statistics:', error));
}

/**
 * Display statistics on dashboard
 */
function displayStatistics(stats) {
  const statsContainer = document.getElementById('statistics');
  statsContainer.innerHTML = '';

  stats.forEach(stat => {
    const card = document.createElement('div');
    card.className = 'stat-card';
    card.innerHTML = `
      <div class="stat-label">${stat.label}</div>
      <div class="stat-value">${stat.value}</div>
    `;
    statsContainer.appendChild(card);
  });
}

/**
 * Load all students from API
 */
function loadStudents() {
  fetch('/api/students/students', {
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  })
    .then(response => response.json())
    .then(data => {
      if (data.success) {
        students = data.data || [];
        displayStudents(students);
      } else if (data.error && data.error.includes('Not authenticated')) {
        window.location.href = '/login.html';
      }
    })
    .catch(error => console.error('Error loading students:', error));
}

/**
 * Display students in table
 */
function displayStudents(studentsToDisplay) {
  const studentsList = document.getElementById('studentsList');
  studentsList.innerHTML = '';

  if (studentsToDisplay.length === 0) {
    studentsList.innerHTML = `
      <tr>
        <td colspan="8" style="text-align: center; padding: 2rem;">
          No students found.
        </td>
      </tr>
    `;
    return;
  }

  studentsToDisplay.forEach(student => {
    const row = document.createElement('tr');
    const fullName = `${student.firstName} ${student.lastName}`;
    const statusClass = student.status === 'Active' ? 'status-active' : 'status-inactive';

    // login status column
    const hasLogin = student.userId != null;
    const loginHtml = hasLogin
      ? `<span class="status-badge status-approved">${student.username}</span>`
      : `<button class="btn btn-sm btn-primary" onclick="openLoginModal(${student.id}, '${student.email || ''}')">Create Login</button>`;

    row.innerHTML = `
      <td><strong>${student.rollNumber}</strong></td>
      <td>${fullName}</td>
      <td>${student.email}</td>
      <td>${student.phoneNumber}</td>
      <td>${student.grade}</td>
      <td>
        <span class="status-badge ${statusClass}">
          ${student.status}
        </span>
      </td>
      <td>${loginHtml}</td>
      <td>
        <div class="action-buttons">
          <button class="btn btn-sm btn-edit" onclick="editStudent(${student.id})">Edit</button>
          <button class="btn btn-sm btn-delete" onclick="showDeleteModal(${student.id}, '${fullName}')">Delete</button>
        </div>
      </td>
    `;
    studentsList.appendChild(row);
  });
}

/**
 * Load applications from API
 */
function loadApplications() {
  fetch('/api/applications/all', {
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  })
    .then(response => response.json())
    .then(data => {
      if (data.success) {
        allApplications = data.data || [];
        applications = allApplications;
        displayApplications(applications);
      } else if (data.error && data.error.includes('Not authenticated')) {
        window.location.href = '/login.html';
      }
    })
    .catch(error => console.error('Error loading applications:', error));
}

/**
 * Display applications in table
 */
function displayApplications(appsToDisplay) {
  const appsList = document.getElementById('applicationsList');
  appsList.innerHTML = '';

  if (appsToDisplay.length === 0) {
    appsList.innerHTML = `
      <tr>
        <td colspan="7" style="text-align: center; padding: 2rem;">
          No applications found
        </td>
      </tr>
    `;
    return;
  }

  appsToDisplay.forEach(app => {
    const row = document.createElement('tr');
    const statusClass = app.status === 'Pending' ? 'status-pending' : 
                        (app.status === 'Approved' ? 'status-approved' : 'status-rejected');
    const submittedDate = new Date(app.submitted_date).toLocaleDateString();

    row.innerHTML = `
      <td>${app.firstName} ${app.lastName}</td>
      <td><strong>${app.rollNumber}</strong></td>
      <td>${app.type}</td>
      <td>${app.title}</td>
      <td>${submittedDate}</td>
      <td>
        <span class="status-badge ${statusClass}">
          ${app.status}
        </span>
      </td>
      <td>
        <button class="btn btn-sm btn-view" onclick="viewApplication(${app.id})">View</button>
      </td>
    `;
    appsList.appendChild(row);
  });
}

/**
 * Filter applications by status
 */
function filterApplications() {
  const filterValue = document.getElementById('applicationFilter').value;
  
  if (!filterValue) {
    applications = allApplications;
  } else {
    applications = allApplications.filter(app => app.status === filterValue);
  }
  
  displayApplications(applications);
}

/**
 * View application details
 */
function viewApplication(appId) {
  const app = allApplications.find(a => a.id === appId);
  if (!app) return;

  currentApplicationId = appId;
  
  const detailsDiv = document.getElementById('applicationDetails');
  const startDate = app.startDate ? new Date(app.startDate).toLocaleDateString() : 'N/A';
  const endDate = app.endDate ? new Date(app.endDate).toLocaleDateString() : 'N/A';
  
  detailsDiv.innerHTML = `
    <div class="application-details">
      <p><strong>Student:</strong> ${app.firstName} ${app.lastName}</p>
      <p><strong>Roll Number:</strong> ${app.rollNumber}</p>
      <p><strong>Grade:</strong> ${app.grade}</p>
      <p><strong>Application Type:</strong> ${app.type}</p>
      <p><strong>Title:</strong> ${app.title}</p>
      <p><strong>Description:</strong></p>
      <p style="background-color: #f9fafb; padding: 1rem; border-radius: 6px;">${app.description}</p>
      <p><strong>Start Date:</strong> ${startDate}</p>
      <p><strong>End Date:</strong> ${endDate}</p>
      <p><strong>Status:</strong> <span class="status-badge status-${app.status.toLowerCase()}">${app.status}</span></p>
      <p><strong>Submitted:</strong> ${new Date(app.submitted_date).toLocaleString()}</p>
    </div>
  `;
  
  document.getElementById('applicationModal').classList.add('active');
}

/**
 * Respond to application
 */
function respondToApplication(status) {
  if (!currentApplicationId) return;

  fetch(`/api/applications/${currentApplicationId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${authToken}`
    },
    body: JSON.stringify({ status })
  })
    .then(response => response.json())
    .then(data => {
      if (data.success) {
        showAlert(data.message || `Application ${status.toLowerCase()}`, 'success');
        closeApplicationModal();
        loadApplications();
      } else {
        showAlert(data.error || 'Failed to update application', 'error');
      }
    })
    .catch(error => {
      console.error('Error:', error);
      showAlert('Failed to update application', 'error');
    });
}

/**
 * Close application modal
 */
function closeApplicationModal() {
  document.getElementById('applicationModal').classList.remove('active');
  currentApplicationId = null;
}

/**
 * Open login creation modal for a student
 */
function openLoginModal(studentId, email) {
  document.getElementById('loginStudentId').value = studentId;
  document.getElementById('loginEmail').value = email || '';
  document.getElementById('loginUsername').value = '';
  document.getElementById('loginPassword').value = '';
  document.getElementById('loginModal').classList.add('active');
}

/**
 * Close login modal
 */
function closeLoginModal() {
  document.getElementById('loginModal').classList.remove('active');
}

/**
 * Handle admin creating student login
 */
function handleLoginCreate(event) {
  event.preventDefault();

  const studentId = document.getElementById('loginStudentId').value;
  const username = document.getElementById('loginUsername').value;
  const password = document.getElementById('loginPassword').value;
  const email = document.getElementById('loginEmail').value;

  fetch('/api/auth/create-student', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${authToken}`
    },
    body: JSON.stringify({ username, password, email, studentId })
  })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        showAlert(data.message || 'Login created successfully', 'success');
        closeLoginModal();
        loadStudents();
      } else {
        showAlert(data.error || 'Failed to create login', 'error');
      }
    })
    .catch(err => {
      console.error(err);
      showAlert('Failed to create login', 'error');
    });
}

/**
 * Open login creation modal for a student
 */
function openLoginModal(studentId, email) {
  document.getElementById('loginStudentId').value = studentId;
  document.getElementById('loginEmail').value = email || '';
  document.getElementById('loginUsername').value = '';
  document.getElementById('loginPassword').value = '';
  document.getElementById('loginModal').classList.add('active');
}

/**
 * Close login modal
 */
function closeLoginModal() {
  document.getElementById('loginModal').classList.remove('active');
}

/**
 * Handle admin creating student login
 */
function handleLoginCreate(event) {
  event.preventDefault();

  const studentId = document.getElementById('loginStudentId').value;
  const username = document.getElementById('loginUsername').value;
  const password = document.getElementById('loginPassword').value;
  const email = document.getElementById('loginEmail').value;

  fetch('/api/auth/create-student', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${authToken}`
    },
    body: JSON.stringify({ username, password, email, studentId })
  })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        showAlert(data.message || 'Login created successfully', 'success');
        closeLoginModal();
        loadStudents();
      } else {
        showAlert(data.error || 'Failed to create login', 'error');
      }
    })
    .catch(err => {
      console.error(err);
      showAlert('Failed to create login', 'error');
    });
}

/**
 * Search students
 */
function searchStudents() {
  const searchTerm = document.getElementById('searchInput').value.toLowerCase();
  const filtered = students.filter(student => {
    const fullName = `${student.firstName} ${student.lastName}`.toLowerCase();
    return (
      fullName.includes(searchTerm) ||
      student.rollNumber.toLowerCase().includes(searchTerm) ||
      student.email.toLowerCase().includes(searchTerm)
    );
  });
  displayStudents(filtered);
}

/**
 * Show add student modal
 */
function showAddStudentModal() {
  editingStudentId = null;
  clearForm();
  document.getElementById('modalTitle').textContent = 'Add New Student';
  document.getElementById('studentModal').classList.add('active');
}

/**
 * Edit student
 */
function editStudent(studentId) {
  const student = students.find(s => s.id === studentId);
  if (!student) return;

  editingStudentId = studentId;
  
  document.getElementById('rollNumber').value = student.rollNumber;
  document.getElementById('firstName').value = student.firstName;
  document.getElementById('lastName').value = student.lastName;
  document.getElementById('email').value = student.email;
  document.getElementById('phoneNumber').value = student.phoneNumber;
  document.getElementById('fatherName').value = student.fatherName;
  document.getElementById('motherName').value = student.motherName;
  document.getElementById('dateOfBirth').value = student.dateOfBirth;
  document.getElementById('gender').value = student.gender;
  document.getElementById('address').value = student.address;
  document.getElementById('grade').value = student.grade;
  document.getElementById('enrollmentDate').value = student.enrollmentDate;
  document.getElementById('status').value = student.status;

  document.getElementById('modalTitle').textContent = 'Edit Student';
  document.getElementById('studentModal').classList.add('active');
}

/**
 * Handle form submission
 */
function handleSubmit(event) {
  event.preventDefault();

  const studentData = {
    rollNumber: document.getElementById('rollNumber').value,
    firstName: document.getElementById('firstName').value,
    lastName: document.getElementById('lastName').value,
    email: document.getElementById('email').value,
    phoneNumber: document.getElementById('phoneNumber').value,
    fatherName: document.getElementById('fatherName').value,
    motherName: document.getElementById('motherName').value,
    dateOfBirth: document.getElementById('dateOfBirth').value,
    gender: document.getElementById('gender').value,
    address: document.getElementById('address').value,
    grade: document.getElementById('grade').value,
    enrollmentDate: document.getElementById('enrollmentDate').value,
    status: document.getElementById('status').value
  };

  const url = editingStudentId ? `/api/students/students/${editingStudentId}` : '/api/students/students';
  const method = editingStudentId ? 'PUT' : 'POST';

  fetch(url, {
    method: method,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${authToken}`
    },
    body: JSON.stringify(studentData)
  })
    .then(response => response.json())
    .then(data => {
      if (data.success) {
        showAlert(data.message || 'Operation successful!', 'success');
        closeModal();
        loadStudents();
        loadStatistics();
      } else {
        showAlert(data.error || 'An error occurred', 'error');
      }
    })
    .catch(error => {
      console.error('Error:', error);
      showAlert('Failed to save student', 'error');
    });
}

/**
 * Show delete confirmation modal
 */
function showDeleteModal(studentId, studentName) {
  deleteStudentId = studentId;
  document.getElementById('deleteMessage').textContent = `Are you sure you want to delete ${studentName}? This action cannot be undone.`;
  document.getElementById('deleteModal').classList.add('active');
}

/**
 * Close delete modal
 */
function closeDeleteModal() {
  document.getElementById('deleteModal').classList.remove('active');
  deleteStudentId = null;
}

/**
 * Confirm and execute delete
 */
function confirmDelete() {
  if (!deleteStudentId) return;

  fetch(`/api/students/students/${deleteStudentId}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  })
    .then(response => response.json())
    .then(data => {
      if (data.success) {
        showAlert('Student deleted successfully', 'success');
        closeDeleteModal();
        loadStudents();
        loadStatistics();
      } else {
        showAlert(data.error || 'Failed to delete student', 'error');
      }
    })
    .catch(error => {
      console.error('Error:', error);
      showAlert('Failed to delete student', 'error');
    });
}

/**
 * Close modal
 */
function closeModal() {
  document.getElementById('studentModal').classList.remove('active');
  clearForm();
  editingStudentId = null;
}

/**
 * Clear form fields
 */
function clearForm() {
  document.getElementById('studentForm').reset();
  document.getElementById('status').value = 'Active';
}

/**
 * Show alert message
 */
function showAlert(message, type) {
  const alert = document.getElementById('successMessage');
  alert.textContent = message;
  alert.className = `alert alert-${type}`;
  alert.style.display = 'block';

  setTimeout(() => {
    alert.style.display = 'none';
  }, 5000);
}

/**
 * Setup form validation
 */
function setupFormValidation() {
  const rollNumberInput = document.getElementById('rollNumber');
  rollNumberInput.addEventListener('input', function() {
    this.value = this.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
  });

  const phoneInput = document.getElementById('phoneNumber');
  phoneInput.addEventListener('input', function() {
    this.value = this.value.replace(/[^0-9-+()]/g, '');
  });
}

/**
 * Logout user
 */
function logout() {
  localStorage.removeItem('authToken');
  localStorage.removeItem('user');
  window.location.href = '/login.html';
}

/**
 * Close modals when clicking outside
 */
window.addEventListener('click', (event) => {
  const studentModal = document.getElementById('studentModal');
  const deleteModal = document.getElementById('deleteModal');
  const applicationModal = document.getElementById('applicationModal');
  
  if (event.target === studentModal) closeModal();
  if (event.target === deleteModal) closeDeleteModal();
  if (event.target === applicationModal) closeApplicationModal();
});
