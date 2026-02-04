# SBSSU Library Management System - Setup Guide

Complete step-by-step installation guide for the Library Management System.

## Prerequisites Installation

### 1. Install Node.js

**Windows:**
1. Download Node.js from https://nodejs.org/
2. Run the installer (.msi file)
3. Follow installation wizard
4. Verify installation:
```bash
node --version
npm --version
```

**macOS:**
```bash
# Using Homebrew
brew install node

# Verify
node --version
npm --version
```

**Linux (Ubuntu/Debian):**
```bash
# Update package index
sudo apt update

# Install Node.js
sudo apt install nodejs npm

# Verify
node --version
npm --version
```

### 2. Install MongoDB

**Windows:**
1. Download MongoDB Community Server from https://www.mongodb.com/try/download/community
2. Run the installer (.msi file)
3. Choose "Complete" installation
4. Install MongoDB as a service
5. Verify installation:
```bash
mongod --version
```

**macOS:**
```bash
# Using Homebrew
brew tap mongodb/brew
brew install mongodb-community

# Start MongoDB
brew services start mongodb-community

# Verify
mongod --version
```

**Linux (Ubuntu/Debian):**
```bash
# Import MongoDB public GPG key
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -

# Create list file for MongoDB
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list

# Update package database
sudo apt-get update

# Install MongoDB
sudo apt-get install -y mongodb-org

# Start MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod

# Verify
mongod --version
```

## Application Setup

### Step 1: Extract and Navigate

Extract the `library-management-system` folder to your desired location, then:

```bash
cd library-management-system
```

### Step 2: Install Dependencies

```bash
npm install
```

This will install all required packages:
- express
- mongoose
- nodemailer
- node-cron
- cors
- dotenv
- bcryptjs
- jsonwebtoken
- validator

### Step 3: Configure Environment Variables

1. Copy the example environment file:
```bash
cp .env.example .env
```

2. Edit `.env` file with your text editor and configure:

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/sbssu_library

# JWT Secret (generate a random string)
JWT_SECRET=your_secure_random_string_here_change_this

# Email Configuration
EMAIL_SERVICE=gmail
EMAIL_USER=your_university_email@gmail.com
EMAIL_PASSWORD=your_gmail_app_password

# Email Settings
EMAIL_FROM=SBSSU Library <noreply@sbssu.edu.in>

# Cron Schedule (9 AM daily)
REMINDER_CRON_SCHEDULE=0 9 * * *
```

### Step 4: Setup Gmail for Email Notifications

#### Enable 2-Factor Authentication

1. Go to Google Account: https://myaccount.google.com/
2. Navigate to Security
3. Enable 2-Step Verification
4. Follow the setup process

#### Generate App Password

1. After enabling 2FA, go to Security
2. Under "2-Step Verification", click on "App passwords"
3. Select "Mail" and "Other (Custom name)"
4. Name it "SBSSU Library System"
5. Click "Generate"
6. Copy the 16-character password
7. Paste this password in `.env` as `EMAIL_PASSWORD`

**Important:** Use the App Password, NOT your regular Gmail password!

### Step 5: Start MongoDB

**Windows:**
MongoDB should be running as a service. If not:
```bash
mongod
```

**macOS:**
```bash
brew services start mongodb-community
```

**Linux:**
```bash
sudo systemctl start mongod
```

### Step 6: Start the Application

**Development Mode** (with auto-reload):
```bash
npm run dev
```

**Production Mode:**
```bash
npm start
```

You should see:
```
========================================
SBSSU Library Management System
Server running on port 3000
Environment: development
========================================
MongoDB Connected: localhost
Email service is ready to send messages
Initializing reminder scheduler: 0 9 * * *
Reminder scheduler initialized successfully
```

### Step 7: Access the Application

Open your web browser and navigate to:
```
http://localhost:3000
```

You should see the SBSSU Library Management System homepage.

## Initial Data Setup

### Add Sample Users

1. Go to **Users** page
2. Register sample students:

**Student 1:**
- Name: Rajesh Kumar
- Roll Number: 2024CSE001
- Email: rajesh.kumar@example.com
- Department: Computer Science
- Year: First Year

**Student 2:**
- Name: Priya Singh
- Roll Number: 2024ECE002
- Email: priya.singh@example.com
- Department: Electronics
- Year: Second Year

### Add Sample Books

1. Go to **Books** page
2. Add sample books:

**Book 1:**
- Book ID: BK001
- Title: Introduction to Algorithms
- Author: Thomas H. Cormen
- ISBN: 9780262033848
- Category: Technology
- Total Copies: 5
- Shelf: A-12
- Published Year: 2009

**Book 2:**
- Book ID: BK002
- Title: Clean Code
- Author: Robert C. Martin
- ISBN: 9780132350884
- Category: Technology
- Total Copies: 3
- Shelf: A-15
- Published Year: 2008

### Issue a Book

1. Go to **Issue / Return** page
2. Fill in the form:
   - Student ID: 2024CSE001
   - Book ID: BK001
   - Issue Date: (today)
   - Due Date: (14 days from today)
3. Click "Issue Book"

### Test Email Reminders

1. Go to **Admin** page
2. Click "Send Reminders Now"
3. Check the email inbox of the student

## Verification Checklist

- [ ] Node.js installed and working
- [ ] MongoDB installed and running
- [ ] Application starts without errors
- [ ] Can access http://localhost:3000
- [ ] Can register new students
- [ ] Can add new books
- [ ] Can issue books
- [ ] Can return books
- [ ] Email reminders working
- [ ] Admin dashboard shows statistics

## Troubleshooting

### Port 3000 already in use

Change the port in `.env`:
```env
PORT=3001
```

### MongoDB connection failed

1. Check if MongoDB is running:
```bash
# Windows/Mac/Linux
mongod --version

# Linux - check service status
sudo systemctl status mongod
```

2. Verify the connection string in `.env`
3. Ensure no firewall is blocking port 27017

### Email not sending

1. Verify Gmail App Password is correct
2. Check that 2FA is enabled on Gmail account
3. Ensure `EMAIL_USER` matches the Gmail account
4. Test email configuration by clicking "Send Reminders Now" in Admin panel
5. Check server console for detailed error messages

### Module not found errors

Reinstall dependencies:
```bash
rm -rf node_modules
npm install
```

### Permission denied errors (Linux/Mac)

Add sudo for MongoDB or change file permissions:
```bash
sudo systemctl start mongod
# or
sudo chown -R $USER:$USER /path/to/library-management-system
```

## Production Deployment

### Prepare for Production

1. Set environment to production:
```env
NODE_ENV=production
```

2. Use a strong JWT secret:
```bash
# Generate random secret
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

3. Set up MongoDB Atlas (cloud database):
   - Create account at https://www.mongodb.com/cloud/atlas
   - Create cluster
   - Get connection string
   - Update `MONGODB_URI` in `.env`

4. Use a process manager:
```bash
npm install -g pm2
pm2 start server.js --name sbssu-library
pm2 save
pm2 startup
```

### Security Considerations

- Use HTTPS in production
- Set up proper firewall rules
- Use environment-specific `.env` files
- Enable MongoDB authentication
- Implement rate limiting
- Regular security updates

## Getting Help

### Check Logs

**Application logs:**
```bash
# If using pm2
pm2 logs sbssu-library

# If running directly
# Check the terminal/console output
```

**MongoDB logs:**
```bash
# Linux
sudo tail -f /var/log/mongodb/mongod.log

# macOS
tail -f /usr/local/var/log/mongodb/mongo.log
```

### Common Issues

1. **"Cannot find module"** → Run `npm install`
2. **Port already in use** → Change PORT in .env or kill the process
3. **MongoDB connection timeout** → Check if MongoDB is running
4. **Email authentication failed** → Verify App Password and 2FA

### Support Resources

- Check README.md for detailed documentation
- Review API endpoints in README.md
- Inspect browser console (F12) for frontend errors
- Check server terminal for backend errors

## Next Steps

Once setup is complete:

1. Customize email templates in `utils/emailService.js`
2. Adjust fine policy in `routes/issues.js`
3. Modify reminder schedule in `.env`
4. Add university logo to `public/assets/`
5. Customize color scheme in `public/css/style.css`

---

**Setup complete! Your SBSSU Library Management System is ready to use.**
