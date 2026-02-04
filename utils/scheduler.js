const cron = require('node-cron');
const Issue = require('../models/Issue');
const { sendDueDateReminder, sendOverdueNotification } = require('./emailService');


 // Check  books due tomorrow and send reminders
 
const checkDueBooks = async () => {
    try {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        tomorrow.setHours(0, 0, 0, 0);

        const endOfTomorrow = new Date(tomorrow);
        endOfTomorrow.setHours(23, 59, 59, 999);

    // Find all issued books due tomorrow that have not received reminder
        const dueBooks = await Issue.find({
            status: 'issued',
            dueDate: { $gte: tomorrow, $lte: endOfTomorrow },
            reminderSent: false
        })
        .populate('user', 'name email')
        .populate('book', 'title');

        console.log(`Found ${dueBooks.length} books due tomorrow`);

        for (const issue of dueBooks) {
            if (issue.user && issue.user.email && issue.book) {
                const emailSent = await sendDueDateReminder(
                    issue.user.email,
                    issue.user.name,
                    issue.book.title,
                    issue.dueDate
                );

                if (emailSent) {
                    issue.reminderSent = true;
                    await issue.save();
                }
            }
        }

        return dueBooks.length;
    } catch (error) {
        console.error('Error checking due books:', error.message);
        return 0;
    }
};


//  Check for overdue books and send notifications

const checkOverdueBooks = async () => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // Find all overdue books that haven't received overdue notification
        const overdueBooks = await Issue.find({
            status: 'issued',
            dueDate: { $lt: today },
            overdueReminderSent: false
        })
        .populate('user', 'name email')
        .populate('book', 'title');

        console.log(`Found ${overdueBooks.length} overdue books`);

        for (const issue of overdueBooks) {
            if (issue.user && issue.user.email && issue.book) {
                const daysOverdue = Math.floor((today - issue.dueDate) / (1000 * 60 * 60 * 24));
                
                const emailSent = await sendOverdueNotification(
                    issue.user.email,
                    issue.user.name,
                    issue.book.title,
                    issue.dueDate,
                    daysOverdue
                );

                if (emailSent) {
                    // Update status and mark reminder sent
                    issue.status = 'overdue';
                    issue.overdueReminderSent = true;
                    issue.fine = daysOverdue * 5; // ₹5 per day
                    await issue.save();
                }
            }
        }

        return overdueBooks.length;
    } catch (error) {
        console.error('Error checking overdue books:', error.message);
        return 0;
    }
};

// Initialize the scheduler
const initializeScheduler = () => {
    // Get cron schedule from environment or use default (9 AM daily)
    const cronSchedule = process.env.REMINDER_CRON_SCHEDULE || '0 9 * * *';

    console.log(`Initializing reminder scheduler: ${cronSchedule}`);

    // Schedule daily check at 9 AM
    cron.schedule(cronSchedule, async () => {
        console.log('Running scheduled reminder check...');
        
        const dueCount = await checkDueBooks();
        const overdueCount = await checkOverdueBooks();
        
        console.log(`Reminder check complete: ${dueCount} due reminders, ${overdueCount} overdue notifications sent`);
    });

    console.log('Reminder scheduler initialized successfully');
};

// Manual trigger for testing
const runManualCheck = async () => {
    console.log('Running manual reminder check...');
    const dueCount = await checkDueBooks();
    const overdueCount = await checkOverdueBooks();
    return { dueCount, overdueCount };
};

module.exports = {
    initializeScheduler,
    runManualCheck,
    checkDueBooks,
    checkOverdueBooks
};
