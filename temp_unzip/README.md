# 🎓 School Management System

A comprehensive web-based School Management System for managing student information, enrollment, and administration with a modern, responsive user interface.

## ✨ Features

### Core Functionality
- **Student Management**
  - Add new students with detailed information
  - Update existing student records
  - Delete student records with confirmation
  - View all students in an organized table format

- **Dashboard**
  - Real-time statistics (Total Students, Active/Inactive counts, Grade distribution)
  - Quick access buttons for common actions
  - Responsive design that works on all devices

### Additional Features
- **Search & Filter**: Quickly find students by name, roll number, or email
- **Student Status Tracking**: Mark students as Active or Inactive
- **Comprehensive Student Records**: Store detailed information including:
  - Personal information (Name, DOB, Gender)
  - Contact details (Email, Phone)
  - Family information (Father's & Mother's names)
  - Academic information (Grade, Roll Number, Enrollment Date)
  - Address details

- **User-Friendly Interface**
  - Modern, clean UI with intuitive navigation
  - Responsive design for desktop, tablet, and mobile devices
  - Modal-based forms for adding/editing students
  - Success/Error notifications
  - Data validation and error handling

## 📋 Technology Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js 4.18.2
- **Database**: SQLite3
- **Body Parser**: For parsing request bodies
- **CORS**: For cross-origin requests

### Frontend
- **HTML5**: Semantic markup
- **CSS3**: Modern styling with flexbox and grid
- **JavaScript (ES6+)**: Client-side logic and API interaction

### Development
- No build tools required
- Runs on any system with Node.js installed

## 🚀 Getting Started

### Prerequisites
- Node.js (v12 or higher) and npm installed
- Git (optional, for cloning the repository)
- Windows, macOS, or Linux OS

### Installation Steps

1. **Extract the project folder** (if you received it as ZIP)
   ```bash
   # Unzip the School-Managment-System.zip file
   ```

2. **Navigate to project directory**
   ```bash
   cd School-Managment-System
   ```

3. **Install dependencies**
   ```bash
   npm install
   ```

   This will install:
   - express
   - sqlite3
   - body-parser
   - cors

4. **Start the server**
   ```bash
   npm start
   ```

   Or for development mode:
   ```bash
   npm run dev
   ```

   You should see output like:
   ```
   ========================================
   🎓 School Management System
   ========================================
   Server is running on: http://localhost:3000
   
   Press Ctrl+C to stop the server
   ========================================
   ```

5. **Open in browser**
   - Open your web browser and navigate to: `http://localhost:3000`
   - The application dashboard will load automatically

## 📁 Project Structure

```
School-Managment-System/
├── public/                      # Frontend files
│   ├── index.html              # Main HTML page
│   ├── css/
│   │   └── style.css           # Application styling
│   └── js/
│       └── app.js              # Client-side JavaScript logic
├── server/                      # Backend files
│   ├── server.js               # Main Express server
│   ├── database.js             # Database operations
│   └── routes.js               # API endpoints
├── data/                        # Database storage
│   └── school.db               # SQLite database (auto-created)
├── package.json                # Project dependencies and scripts
└── README.md                   # This file
```

## 🔌 API Endpoints

### Students Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/students` | Get all students (Admin only, includes login info) |
| GET | `/api/students/:id` | Get student by ID (Admin or own) |
| POST | `/api/students` | Create new student (Admin only) |
| PUT | `/api/students/:id` | Update student (Admin only) |
| DELETE | `/api/students/:id` | Delete student (Admin only) |
| GET | `/api/statistics` | Get dashboard statistics (Admin only) |

### Public Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/public/statistics` | Get statistics for home page (no auth needed) |

### Authentication Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Login for admin or student |
| POST | `/api/auth/register` | Student self-register (disabled for normal use) |
| POST | `/api/auth/create-student` | Create a login for existing student (Admin only) |


### Request/Response Examples

#### Add Student (POST)
```json
{
  "rollNumber": "STU001",
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe@email.com",
  "phoneNumber": "+1-234-567-8900",
  "fatherName": "Robert Doe",
  "motherName": "Jane Doe",
  "dateOfBirth": "2008-05-15",
  "gender": "Male",
  "address": "123 School Street, City",
  "grade": "10th",
  "enrollmentDate": "2024-01-15",
  "status": "Active"
}
```

#### Response
```json
{
  "success": true,
  "message": "Student added successfully"
}
```

## 🎯 How to Use

### Adding a Student
1. Login as **Administrator** using admin credentials.
2. Click "Add New Student" button in the dashboard.
3. Fill in all required fields (marked with *) and save.
4. Confirm the success message.

### Creating Student Login Accounts
Only administrators can create login credentials for students once their records exist.
1. In the **Student Management** section, look at the "Login" column.
   - If a username is shown, the account has been created.
   - If the column shows a "Create Login" button, the account is pending.
2. Click "Create Login" for the desired student.
3. Fill in a username, password (at least 6 characters), and email; then submit.
4. The student can now log in via the student portal using those credentials.

Note: Student self-registration is disabled; accounts must be provisioned by an administrator.

### Editing a Student
1. Go to Students section
2. Click "Edit" button on the desired student row
3. Modify the information
4. Click "Save Student"

### Deleting a Student
1. Go to Students section
2. Click "Delete" button on the desired student
3. Confirm the deletion in the popup
4. Student will be removed from the system

### Searching Students
1. Go to Students section
2. Use the search box to filter by:
   - Student name
   - Roll number
   - Email address
3. Results update in real-time as you type

### Viewing Dashboard
1. Click "Dashboard" in the navigation
2. View statistics including:
   - Total number of students
   - Active students count
   - Inactive students count
   - Student distribution by grade

## ⚙️ Configuration

### Change Server Port
Edit `server/server.js` and change:
```javascript
const PORT = process.env.PORT || 3000;
```

To your desired port number.

### Database Location
The SQLite database is stored in the `data/` folder. It's automatically created on first run.

## 🐛 Troubleshooting

### Port already in use
If port 3000 is already in use:
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# macOS/Linux
lsof -i :3000
kill -9 <PID>
```

Or change the PORT in server.js

### Database errors
- Ensure the `data/` folder exists with write permissions
- Delete `data/school.db` to reset (will lose all data)

### NPM dependencies not installing
```bash
# Clear npm cache
npm cache clean --force

# Try installing again
npm install
```

## 📝 Notes

- All times are stored in YYYY-MM-DD format
- Roll numbers and emails must be unique
- The database automatically timestamps all records
- All changes are immediately reflected in the UI

## 🔒 Security Considerations

This is a demonstration application. For production use, consider:
- Adding user authentication
- Implementing input validation and sanitization
- Using environment variables for sensitive data
- Adding database encryption
- Implementing HTTPS
- Adding role-based access control

## 📄 License

This project is provided as-is for educational purposes.

## 👨‍💻 Development

### Adding New Features
1. Modify `/server/routes.js` for new API endpoints
2. Update `/server/database.js` for database queries
3. Update `/public/js/app.js` for frontend logic
4. Update `/public/index.html` for new UI elements
5. Style new components in `/public/css/style.css`

### Database Schema
Current table: `students`
- id (INTEGER, PRIMARY KEY)
- rollNumber (TEXT, UNIQUE)
- firstName (TEXT)
- lastName (TEXT)
- email (TEXT, UNIQUE)
- phoneNumber (TEXT)
- fatherName (TEXT)
- motherName (TEXT)
- dateOfBirth (DATE)
- gender (TEXT)
- address (TEXT)
- grade (TEXT)
- enrollmentDate (DATE)
- status (TEXT)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)

## 📞 Support

For issues or questions:
1. Check the Troubleshooting section above
2. Review error messages in the browser console (F12)
3. Check server logs in terminal

## 🎉 Thank You

Thank you for using the School Management System. We hope this application helps streamline your school's administrative tasks!

---

**Version**: 1.0.0  
**Last Updated**: March 2, 2026  
**Status**: Production Ready
