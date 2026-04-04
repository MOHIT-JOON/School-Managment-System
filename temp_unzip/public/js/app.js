/**
 * School Management System - Frontend JavaScript
 * Handles all client-side operations
 */

let students = [];
let editingStudentId = null;
let deleteStudentId = null;

/**
 * Initialize the application on page load
 */
document.addEventListener('DOMContentLoaded', () => {
  loadStatistics();
  // Public home page only displays statistics. Student add/update/delete
  // are admin-only and available from the admin portal.
});

/**
 * Show specific section
 */
function showSection(sectionName) {
  // Hide all sections
  const sections = document.querySelectorAll('.section');
  sections.forEach(section => section.classList.remove('active'));

  // Show selected section
  document.getElementById(sectionName + '-section').classList.add('active');

  // Update nav buttons
  const navBtns = document.querySelectorAll('.nav-btn');
  navBtns.forEach(btn => btn.classList.remove('active'));
  event.target.classList.add('active');

  // Reload data if switching to students section
  if (sectionName === 'students') {
    loadStudents();
  } else {
    loadStatistics();
  }
}

/**
 * Load statistics from API
 */
function loadStatistics() {
  fetch('/api/public/statistics')
    .then(response => response.json())
    .then(data => {
      if (data.success) {
        displayStatistics(data.data);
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
  fetch('/api/students')
    .then(response => response.json())
    .then(data => {
      if (data.success) {
        students = data.data || [];
        displayStudents(students);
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
        <td colspan="7" style="text-align: center; padding: 2rem;">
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
    // Show action buttons only for admins (home page is public)
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    const isAdmin = user && user.role === 'admin';
    const actionsHtml = isAdmin ? `
      <div class="action-buttons">
        <button class="btn btn-sm btn-edit" onclick="editStudent(${student.id})">Edit</button>
        <button class="btn btn-sm btn-delete" onclick="showDeleteModal(${student.id}, '${fullName}')">Delete</button>
      </div>
    ` : '';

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
      <td>${actionsHtml}</td>
    `;
    studentsList.appendChild(row);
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
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  if (!user || user.role !== 'admin') {
    showAlert('Administrator login required to add students. Redirecting to login...', 'warning');
    setTimeout(() => { window.location.href = '/login.html#admin'; }, 1200);
    return;
  }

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
  
  // Populate form with student data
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

  const url = editingStudentId ? `/api/students/${editingStudentId}` : '/api/students';
  const method = editingStudentId ? 'PUT' : 'POST';

  fetch(url, {
    method: method,
    headers: {
      'Content-Type': 'application/json',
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

  fetch(`/api/students/${deleteStudentId}`, {
    method: 'DELETE'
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

  // Auto-hide after 5 seconds
  setTimeout(() => {
    alert.style.display = 'none';
  }, 5000);
}

/**
 * Setup form validation
 */
function setupFormValidation() {
  const rollNumberInput = document.getElementById('rollNumber');
  
  // Add input validation listeners
  rollNumberInput.addEventListener('input', function() {
    this.value = this.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
  });

  const phoneInput = document.getElementById('phoneNumber');
  phoneInput.addEventListener('input', function() {
    this.value = this.value.replace(/[^0-9-+()]/g, '');
  });
}

/**
 * Close modals when clicking outside
 */
window.addEventListener('click', (event) => {
  const studentModal = document.getElementById('studentModal');
  const deleteModal = document.getElementById('deleteModal');
  
  if (event.target === studentModal) {
    closeModal();
  }
  if (event.target === deleteModal) {
    closeDeleteModal();
  }
});

/**
 * Keyboard shortcuts
 */
document.addEventListener('keydown', (event) => {
  // ESC key to close modals
  if (event.key === 'Escape') {
    closeModal();
    closeDeleteModal();
  }
});
