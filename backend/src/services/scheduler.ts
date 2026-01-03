import cron from 'node-cron';
import { runDailyReminders } from './reminderLogic';

export const initScheduler = () => {
    console.log('📅 Scheduler Initialized.');

    // Schedule task to run at 09:00 AM every day
    // Cron format: Minute Hour DayOfMonth Month DayOfWeek
    cron.schedule('0 9 * * *', () => {
        console.log('⏰ Triggering Scheduled Reminder Job...');
        runDailyReminders();
    });

    // DEV MODE: Also run it 10 seconds after startup for testing
    // DEV MODE: Also run it 5 seconds after startup for testing
    setTimeout(() => {
        console.log('🧪 DEV: Running test reminder job...');
        runDailyReminders();
    }, 5000);
};
