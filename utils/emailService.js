const nodemailer = require('nodemailer');

// Create transporter
const transporter = nodemailer.createTransport({
    service: process.env.EMAIL_SERVICE || 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
    }
});

// Verify transporter configuration
transporter.verify((error, success) => {
    if (error) {
        console.error('Email transporter verification failed:', error.message);
    } else {
        console.log('Email service is ready to send messages');
    }
});

/**
 * Send due date reminder email
 */
const sendDueDateReminder = async (userEmail, userName, bookTitle, dueDate) => {
    const formattedDate = new Date(dueDate).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    });

    const mailOptions = {
        from: process.env.EMAIL_FROM,
        to: userEmail,
        subject: 'Library Book Due Date Reminder - SBSSU',
        html: `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background-color: #b11217; color: white; padding: 20px; text-align: center; }
                    .content { background-color: #f9f9f9; padding: 30px; border: 1px solid #ddd; }
                    .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
                    .button { background-color: #b11217; color: white; padding: 12px 30px; 
                             text-decoration: none; display: inline-block; margin-top: 15px; 
                             border-radius: 4px; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h2>Sardar Beant Singh State University</h2>
                        <p>Library Management System</p>
                    </div>
                    <div class="content">
                        <h3>Book Due Date Reminder</h3>
                        <p>Dear ${userName},</p>
                        <p>This is a friendly reminder that the following book is due soon:</p>
                        <p><strong>Book Title:</strong> ${bookTitle}</p>
                        <p><strong>Due Date:</strong> ${formattedDate}</p>
                        <p>Please return the book on or before the due date to avoid any fines.</p>
                        <p>If you need to extend the borrowing period, please contact the library administration.</p>
                        <p style="margin-top: 20px;">Thank you,<br>SBSSU Library Team</p>
                    </div>
                    <div class="footer">
                        <p>Sardar Beant Singh State University, Gurdaspur, Punjab, India</p>
                        <p>This is an automated message. Please do not reply to this email.</p>
                    </div>
                </div>
            </body>
            </html>
        `
    };

    try {
        await transporter.sendMail(mailOptions);
        console.log(`Due date reminder sent to ${userEmail} for book: ${bookTitle}`);
        return true;
    } catch (error) {
        console.error(`Failed to send due date reminder to ${userEmail}:`, error.message);
        return false;
    }
};

/**
 * Send overdue notification email
 */
const sendOverdueNotification = async (userEmail, userName, bookTitle, dueDate, daysOverdue) => {
    const formattedDate = new Date(dueDate).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    });

    const mailOptions = {
        from: process.env.EMAIL_FROM,
        to: userEmail,
        subject: 'URGENT: Overdue Book Notice - SBSSU Library',
        html: `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background-color: #b11217; color: white; padding: 20px; text-align: center; }
                    .content { background-color: #fff3cd; padding: 30px; border: 2px solid #ffc107; }
                    .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
                    .warning { color: #d32f2f; font-weight: bold; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h2>Sardar Beant Singh State University</h2>
                        <p>Library Management System</p>
                    </div>
                    <div class="content">
                        <h3 class="warning">⚠️ OVERDUE BOOK NOTICE</h3>
                        <p>Dear ${userName},</p>
                        <p>The following book is now <strong>${daysOverdue} day(s) overdue</strong>:</p>
                        <p><strong>Book Title:</strong> ${bookTitle}</p>
                        <p><strong>Due Date:</strong> ${formattedDate}</p>
                        <p class="warning">Please return this book immediately to avoid accumulating fines.</p>
                        <p><strong>Fine Policy:</strong> ₹5 per day for overdue books</p>
                        <p>Kindly visit the library at your earliest convenience to return the book.</p>
                        <p style="margin-top: 20px;">Regards,<br>SBSSU Library Administration</p>
                    </div>
                    <div class="footer">
                        <p>Sardar Beant Singh State University, Gurdaspur, Punjab, India</p>
                        <p>This is an automated message. Please do not reply to this email.</p>
                    </div>
                </div>
            </body>
            </html>
        `
    };

    try {
        await transporter.sendMail(mailOptions);
        console.log(`Overdue notification sent to ${userEmail} for book: ${bookTitle}`);
        return true;
    } catch (error) {
        console.error(`Failed to send overdue notification to ${userEmail}:`, error.message);
        return false;
    }
};

module.exports = {
    sendDueDateReminder,
    sendOverdueNotification
};
