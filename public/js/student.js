/**
 * Student Dashboard JavaScript
 * Handles student profile and application management
 */

let studentData = null;
let myApplications = [];
let allMyApplications = [];
let authToken = null;
let currentUser = null;

/**
 * Initialize the application on page load
 */
document.addEventListener('DOMContentLoaded', () => {
  // Check authentication
  const token = localStorage.getItem('authToken');
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  if (!token || !user || user.role !== 'student') {
    window.location.href = '/login.html';
    return;
  }

  authToken = token;
  currentUser = user;
  
  loadStudentProfile();
  loadMyApplications();
});

/**
 * Load student profile from API
 */
function loadStudentProfile() {
  const profileCard = document.getElementById('profileCard');

  // ensure we have a studentId to request
  if (!currentUser.studentId) {
    profileCard.innerHTML = '<p class="error-message">No profile associated with this account. Please contact your administrator.</p>';
    console.error('loadStudentProfile: missing studentId on user', currentUser);
    return;
  }

  fetch(`/api/students/${currentUser.studentId}`, {
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  })
    .then(response => response.json())
    .then(data => {
      if (data.success) {
        studentData = data.data;
        displayStudentProfile();
      } else {
        // display error inside profile area
        const msg = data.error || 'Failed to load profile';
        profileCard.innerHTML = `<p class="error-message">${msg}</p>`;
        if (msg.includes('Not authenticated')) {
          window.location.href = '/login.html';
        }
      }
    })
    .catch(error => {
      console.error('Error loading profile:', error);
      profileCard.innerHTML = '<p class="error-message">Error fetching profile. Please try again later.</p>';
    });
}

/**
 * Display student profile
 */
function displayStudentProfile() {
  const profileCard = document.getElementById('profileCard');
  
  profileCard.innerHTML = `
    <div class="profile-details">
      <h3>${studentData.firstName} ${studentData.lastName}</h3>
      
      <div class="profile-grid">
        <div class="profile-item">
          <label>Roll Number</label>
          <p>${studentData.rollNumber}</p>
        </div>
        <div class="profile-item">
          <label>Email</label>
          <p>${studentData.email}</p>
        </div>
        <div class="profile-item">
          <label>Phone</label>
          <p>${studentData.phoneNumber}</p>
        </div>
        <div class="profile-item">
          <label>Grade</label>
          <p>${studentData.grade}</p>
        </div>
        <div class="profile-item">
          <label>Date of Birth</label>
          <p>${new Date(studentData.dateOfBirth).toLocaleDateString()}</p>
        </div>
        <div class="profile-item">
          <label>Gender</label>
          <p>${studentData.gender}</p>
        </div>
        <div class="profile-item">
          <label>Enrollment Date</label>
          <p>${new Date(studentData.enrollmentDate).toLocaleDateString()}</p>
        </div>
        <div class="profile-item">
          <label>Status</label>
          <p>
            <span class="status-badge ${studentData.status === 'Active' ? 'status-active' : 'status-inactive'}">
              ${studentData.status}
            </span>
          </p>
        </div>
      </div>

      <div class="profile-family">
        <h4>Family Information</h4>
        <div class="profile-grid">
          <div class="profile-item">
            <label>Father's Name</label>
            <p>${studentData.fatherName}</p>
          </div>
          <div class="profile-item">
            <label>Mother's Name</label>
            <p>${studentData.motherName}</p>
          </div>
        </div>
      </div>

      <div class="profile-address">
        <h4>Address</h4>
        <p>${studentData.address}</p>
      </div>
    </div>
  `;
}

/**
 * Load my applications from API
 */
function loadMyApplications() {
  fetch(`/api/applications/student/${currentUser.studentId}`, {
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  })
    .then(response => response.json())
    .then(data => {
      if (data.success) {
        allMyApplications = data.data || [];
        myApplications = allMyApplications;
        displayMyApplications(myApplications);
      } else if (data.error && data.error.includes('Not authenticated')) {
        window.location.href = '/login.html';
      }
    })
    .catch(error => console.error('Error loading applications:', error));
}

/**
 * Display my applications
 */
function displayMyApplications(appsToDisplay) {
  const appsList = document.getElementById('myApplicationsList');
  appsList.innerHTML = '';

  if (appsToDisplay.length === 0) {
    appsList.innerHTML = `
      <tr>
        <td colspan="6" style="text-align: center; padding: 2rem;">
          No applications yet. <a href="#" onclick="showSection('new-application'); return false;">Submit your first application</a>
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
      <td>${app.type}</td>
      <td><strong>${app.title}</strong></td>
      <td>${app.description.substring(0, 50)}...</td>
      <td>${submittedDate}</td>
      <td>
        <span class="status-badge ${statusClass}">
          ${app.status}
        </span>
      </td>
      <td>
        <button class="btn btn-sm btn-view" onclick="viewApplicationDetails(${app.id})">View</button>
      </td>
    `;
    appsList.appendChild(row);
  });
}

/**
 * Filter my applications by status
 */
function filterMyApplications() {
  const filterValue = document.getElementById('appStatusFilter').value;
  
  if (!filterValue) {
    myApplications = allMyApplications;
  } else {
    myApplications = allMyApplications.filter(app => app.status === filterValue);
  }
  
  displayMyApplications(myApplications);
}

/**
 * View application details
 */
function viewApplicationDetails(appId) {
  const app = allMyApplications.find(a => a.id === appId);
  if (!app) return;

  const startDate = app.startDate ? new Date(app.startDate).toLocaleDateString() : 'N/A';
  const endDate = app.endDate ? new Date(app.endDate).toLocaleDateString() : 'N/A';
  const submittedDate = new Date(app.submitted_date).toLocaleString();
  
  const content = document.getElementById('applicationDetailsContent');
  content.innerHTML = `
    <div class="application-details">
      <div class="detail-row">
        <strong>Type:</strong>
        <span>${app.type}</span>
      </div>
      <div class="detail-row">
        <strong>Title:</strong>
        <span>${app.title}</span>
      </div>
      <div class="detail-row">
        <strong>Description:</strong>
        <p style="background-color: #f9fafb; padding: 1rem; border-radius: 6px; margin-top: 0.5rem;">${app.description}</p>
      </div>
      <div class="detail-row">
        <strong>Start Date:</strong>
        <span>${startDate}</span>
      </div>
      <div class="detail-row">
        <strong>End Date:</strong>
        <span>${endDate}</span>
      </div>
      <div class="detail-row">
        <strong>Status:</strong>
        <span class="status-badge status-${app.status.toLowerCase()}">${app.status}</span>
      </div>
      <div class="detail-row">
        <strong>Submitted:</strong>
        <span>${submittedDate}</span>
      </div>
    </div>
  `;
  
  document.getElementById('applicationDetailsModal').classList.add('active');
}

/**
 * Close application details modal
 */
function closeApplicationDetailsModal() {
  document.getElementById('applicationDetailsModal').classList.remove('active');
}

/**
 * Update application form based on type
 */
function updateApplicationForm() {
  const appType = document.getElementById('appType').value;
  const dateFieldsRow = document.getElementById('dateFieldsRow');
  
  // Show date fields for Leave and Event types
  if (appType === 'Leave' || appType === 'Event') {
    dateFieldsRow.style.display = 'grid';
  } else {
    dateFieldsRow.style.display = 'none';
  }
}

/**
 * Handle application form submission
 */
function handleApplicationSubmit(event) {
  event.preventDefault();

  const appType = document.getElementById('appType').value;
  const appTitle = document.getElementById('appTitle').value;
  const appDescription = document.getElementById('appDescription').value;
  const startDate = document.getElementById('startDate').value || null;
  const endDate = document.getElementById('endDate').value || null;

  if (!appType || !appTitle || !appDescription) {
    showAlert('Please fill in all required fields', 'error');
    return;
  }

  const applicationData = {
    studentId: currentUser.studentId,
    type: appType,
    title: appTitle,
    description: appDescription,
    startDate: startDate,
    endDate: endDate
  };

  fetch('/api/applications', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${authToken}`
    },
    body: JSON.stringify(applicationData)
  })
    .then(response => response.json())
    .then(data => {
      if (data.success) {
        showAlert(data.message || 'Application submitted successfully!', 'success');
        document.getElementById('applicationForm').reset();
        document.getElementById('dateFieldsRow').style.display = 'none';
        
        // Reload applications after 1.5 seconds
        setTimeout(() => {
          loadMyApplications();
          showSection('applications');
        }, 1500);
      } else {
        showAlert(data.error || 'Failed to submit application', 'error');
      }
    })
    .catch(error => {
      console.error('Error:', error);
      showAlert('Failed to submit application', 'error');
    });
}

/**
 * Show section
 */
function showSection(sectionName) {
  const sections = document.querySelectorAll('.section');
  sections.forEach(section => section.classList.remove('active'));
  document.getElementById(sectionName + '-section').classList.add('active');

  const navBtns = document.querySelectorAll('.nav-btn:not(.logout-btn)');
  navBtns.forEach(btn => btn.classList.remove('active'));
  event.target.classList.add('active');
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
 * Logout user
 */
function logout() {
  localStorage.removeItem('authToken');
  localStorage.removeItem('user');
  window.location.href = '/login.html';
}

/**
 * Close modal when clicking outside
 */
window.addEventListener('click', (event) => {
  const modal = document.getElementById('applicationDetailsModal');
  if (event.target === modal) {
    closeApplicationDetailsModal();
  }
});
