# SBSSU Library Management System

A comprehensive, modern web-based Library Management System for **Sardar Beant Singh State University**, Gurdaspur, Punjab, India.

## 🎯 Features

### Core Functionality
- **User Management** - Register and manage student accounts with comprehensive profiles
- **Book Management** - Add, update, delete, and track library books with categorization
- **Issue & Return System** - Seamless book issuing with automatic due-date calculation (14 days default)
- **Automated Email Reminders** - Smart notification system that sends:
  - Reminder emails **one day before** the due date
  - Overdue notifications **after** the book becomes overdue
- **Admin Dashboard** - Comprehensive overview with statistics and recent activities

### Technical Highlights
- **RESTful API** - Clean, well-documented backend API
- **Automated Scheduling** - Background cron jobs for daily reminder checks (9 AM default)
- **MongoDB Database** - Robust NoSQL database with proper indexing
- **Modern UI** - Professional, responsive design matching university branding
- **Email Integration** - Nodemailer with customizable templates

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- Gmail account (or any SMTP email service)

### Installation

1. **Clone and setup**
```bash
cd library-management-system
npm install
```

2. **Configure environment**
```bash
cp .env.example .env
```

Edit `.env` file with your settings:
```env
# Server
PORT=3000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/sbssu_library

# JWT Secret
JWT_SECRET=your_secure_jwt_secret_here

# Email Configuration (Gmail)
EMAIL_SERVICE=gmail
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_gmail_app_password

# Email Settings
EMAIL_FROM=SBSSU Library <noreply@sbssu.edu.in>

# Cron Schedule (9 AM daily)
REMINDER_CRON_SCHEDULE=0 9 * * *
```

3. **Setup Gmail App Password** (for email notifications)
   - Go to Google Account Settings → Security
   - Enable 2-Factor Authentication
   - Generate an "App Password" for Mail
   - Use this password in EMAIL_PASSWORD

4. **Start the application**
```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

5. **Access the application**
```
http://localhost:3000
```

## 📧 Email Notification System

### How It Works

The system runs an automated background job every day at 9 AM (configurable) that:

1. **Checks for books due tomorrow** → Sends reminder emails to students
2. **Checks for overdue books** → Sends overdue notifications with fine information

### Email Templates

**Due Date Reminder Email:**
- Sent: 1 day before due date
- Contains: Student name, book title, due date
- Action: Encourages timely return

**Overdue Notification Email:**
- Sent: After book becomes overdue
- Contains: Days overdue, fine amount (₹5/day)
- Urgency: Marked as important

### Manual Trigger

Admins can manually trigger the reminder check from the Admin Dashboard using the "Send Reminders Now" button.

## 📚 API Documentation

### Base URL
```
http://localhost:3000/api
```

### Users API

**Get all users**
```http
GET /api/users
```

**Get single user**
```http
GET /api/users/:id
```

**Create new user**
```http
POST /api/users
Content-Type: application/json

{
  "name": "Rajesh Kumar",
  "rollNumber": "2024CSE001",
  "email": "rajesh@example.com",
  "phone": "+91 9876543210",
  "department": "Computer Science",
  "year": 1
}
```

**Update user**
```http
PUT /api/users/:id
```

**Delete user**
```http
DELETE /api/users/:id
```

### Books API

**Get all books**
```http
GET /api/books
```

**Search books**
```http
GET /api/books/search?q=python
```

**Get single book**
```http
GET /api/books/:id
```

**Create new book**
```http
POST /api/books
Content-Type: application/json

{
  "bookId": "BK001",
  "title": "Introduction to Algorithms",
  "author": "Thomas H. Cormen",
  "isbn": "9780262033848",
  "publisher": "MIT Press",
  "category": "Technology",
  "totalCopies": 5,
  "shelf": "A-12",
  "publishedYear": 2009
}
```

**Update book**
```http
PUT /api/books/:id
```

**Delete book**
```http
DELETE /api/books/:id
```

### Issues API

**Get all issues**
```http
GET /api/issues
GET /api/issues?status=issued
GET /api/issues?status=overdue
```

**Get user's issues**
```http
GET /api/issues/user/:userId
```

**Issue a book**
```http
POST /api/issues
Content-Type: application/json

{
  "userId": "2024CSE001",
  "bookId": "BK001",
  "issueDate": "2026-02-01",
  "dueDate": "2026-02-15"
}
```

**Return a book**
```http
PUT /api/issues/:id/return
```

**Get dashboard stats**
```http
GET /api/issues/stats/dashboard
```

### Admin API

**Send reminders manually**
```http
POST /api/admin/send-reminders
```

**Get system statistics**
```http
GET /api/admin/stats
```

**Get recent activities**
```http
GET /api/admin/activities
```

## 🗄️ Database Schema

### User Collection
```javascript
{
  name: String,
  rollNumber: String (unique, uppercase),
  email: String (unique, lowercase),
  phone: String,
  department: String,
  year: Number (1-5),
  isActive: Boolean,
  booksIssued: [ObjectId],
  createdAt: Date
}
```

### Book Collection
```javascript
{
  bookId: String (unique, uppercase),
  title: String,
  author: String,
  isbn: String (unique),
  publisher: String,
  category: Enum,
  totalCopies: Number,
  availableCopies: Number,
  shelf: String,
  publishedYear: Number,
  isActive: Boolean,
  createdAt: Date
}
```

### Issue Collection
```javascript
{
  user: ObjectId (ref: User),
  book: ObjectId (ref: Book),
  issueDate: Date,
  dueDate: Date,
  returnDate: Date,
  status: Enum ['issued', 'returned', 'overdue'],
  fine: Number,
  reminderSent: Boolean,
  overdueReminderSent: Boolean,
  createdAt: Date
}
```

## 🎨 Design System

### Color Palette
- **Primary Red:** #b11217 (University brand color)
- **Gold Accent:** #d4af37
- **Success:** #28a745
- **Warning:** #ffc107
- **Danger:** #dc3545

### Typography
- **Display Font:** Merriweather (serif) - For headings
- **Body Font:** Open Sans (sans-serif) - For content

## 📁 Project Structure

```
library-management-system/
├── config/
│   └── database.js          # MongoDB connection
├── models/
│   ├── User.js              # User schema
│   ├── Book.js              # Book schema
│   └── Issue.js             # Issue/Return schema
├── routes/
│   ├── users.js             # User routes
│   ├── books.js             # Book routes
│   ├── issues.js            # Issue routes
│   └── admin.js             # Admin routes
├── utils/
│   ├── emailService.js      # Email functionality
│   └── scheduler.js         # Cron jobs
├── public/
│   ├── css/
│   │   └── style.css        # Styles
│   ├── js/
│   │   ├── app.js           # Homepage
│   │   ├── books.js         # Books page
│   │   ├── users.js         # Users page
│   │   ├── issue.js         # Issue page
│   │   └── admin.js         # Admin page
│   ├── assets/              # Images/logos
│   ├── index.html           # Homepage
│   ├── books.html           # Books management
│   ├── users.html           # User management
│   ├── issue.html           # Issue/Return
│   └── admin.html           # Admin dashboard
├── server.js                # Main server file
├── package.json
└── .env                     # Environment variables
```

## 🔐 Security Features

- Input validation using validator.js
- Soft delete for data retention
- Environment variable configuration
- Email rate limiting
- Safe MongoDB queries with Mongoose

## 🧪 Testing the System

### Test Workflow

1. **Register a student**
   - Go to Users page
   - Fill in student details
   - Submit form

2. **Add books**
   - Go to Books page
   - Add sample books
   - Verify in book list

3. **Issue a book**
   - Go to Issue/Return page
   - Enter student ID and book ID
   - Set issue and due dates
   - Submit

4. **Test email reminders**
   - Go to Admin Dashboard
   - Click "Send Reminders Now"
   - Check email inbox

5. **Return a book**
   - Go to Issue/Return page
   - Find issued book in table
   - Click "Return" button
   - Check if fine is calculated

## 🛠️ Customization

### Change Reminder Schedule
Edit `.env`:
```env
# Run at 8 AM daily
REMINDER_CRON_SCHEDULE=0 8 * * *

# Run every 6 hours
REMINDER_CRON_SCHEDULE=0 */6 * * *
```

### Change Fine Policy
Edit `routes/issues.js` and `utils/scheduler.js`:
```javascript
// Change from ₹5 per day to ₹10 per day
issue.fine = daysOverdue * 10;
```

### Change Lending Period
Edit `public/js/issue.js`:
```javascript
// Change from 14 days to 21 days
dueDate.setDate(today.getDate() + 21);
```

## 🐛 Troubleshooting

### Email not sending
- Verify Gmail App Password is correct
- Check 2-Factor Authentication is enabled
- Ensure EMAIL_USER and EMAIL_PASSWORD are set in .env

### MongoDB connection error
- Ensure MongoDB is running: `mongod`
- Check MONGODB_URI in .env
- Verify MongoDB is installed

### Cron job not running
- Check server logs for scheduler initialization
- Verify REMINDER_CRON_SCHEDULE syntax
- Test manual reminder trigger from Admin Dashboard

## 📝 License

MIT License - Free to use for educational institutions

## 👥 Support

For issues or questions:
- Check the troubleshooting section
- Review API documentation
- Inspect browser console for frontend errors
- Check server logs for backend errors

## 🎓 About SBSSU

Sardar Beant Singh State University is located in Gurdaspur, Punjab, India. This library management system is designed to modernize and streamline library operations with automated digital workflows.

---

**Built with ❤️ for Sardar Beant Singh State University**
