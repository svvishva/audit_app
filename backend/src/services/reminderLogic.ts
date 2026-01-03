import prisma from '../prisma/client';
import { sendWhatsAppMessage } from './whatsappService';
import { sendOtpEmail } from './emailService'; // We can reuse or create a new sendReminderEmail
import nodemailer from 'nodemailer';

// Helper to send generic email
const sendReminderEmail = async (to: string, subject: string, text: string) => {
    // Re-using the transporter from emailService logic (copy-paste for independence or export config)
    // For speed, let's just assume we use the same credentials
    const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: parseInt(process.env.SMTP_PORT || '587'),
        secure: false, // true for 465, false for other ports
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
        },
    });

    try {
        await transporter.sendMail({
            from: process.env.SMTP_FROM,
            to,
            subject,
            text,
        });
        console.log(`📧 [EMAIL SENT] To: ${to}`);
        return true;
    } catch (error) {
        console.error('Email Failed:', error);
        return false;
    }
}

export const runDailyReminders = async () => {
    console.log('⏰ Running Daily Reminder Check...');

    const today = new Date();
    const currentDay = today.getDate();
    const currentMonth = new Date(today.getFullYear(), today.getMonth(), 1); // 1st of month

    try {
        // 1. Find Clients with due day == today
        // In a real app, you might check dueDay <= currentDay for catch-up
        // 1. Get ALL Active Clients to ensure no one is missed (Self-Healing)
        const allClients = await prisma.client.findMany({
            where: { status: 'ACTIVE' }
        });

        console.log(`Checking ${allClients.length} active clients for cycles...`);

        // 2. Iterate all clients to ensure they have a cycle for this month
        for (const client of allClients) {
            // Check/Create Audit Cycle for this month
            let cycle = await prisma.auditCycle.findUnique({
                where: {
                    clientId_month: {
                        clientId: client.id,
                        month: currentMonth
                    }
                }
            });

            // If no cycle exists, create one (Catch-up for manually added clients before logic update)
            if (!cycle) {
                // Determine status based on due date
                // Note: client.dueDay is just a day number (e.g. 5)
                // We need to construct the actual date for this month
                const cycleDueDate = new Date(today.getFullYear(), today.getMonth(), client.dueDay);

                let initialStatus: 'PENDING' | 'OVERDUE' = 'PENDING';
                if (today.getDate() > client.dueDay) {
                    initialStatus = 'OVERDUE';
                }

                cycle = await prisma.auditCycle.create({
                    data: {
                        clientId: client.id,
                        month: currentMonth,
                        dueDate: cycleDueDate,
                        status: initialStatus
                    }
                });
                console.log(`✨ Created missing cycle for ${client.name} (Status: ${initialStatus})`);
            }

            // 3. If Pending AND Due is Today, Send Reminders
            // Only send if it matches today's check criteria, essentially replacing the old "clientsDue" loop logic
            if (client.dueDay === currentDay && (cycle.status === 'PENDING' || cycle.status === 'OVERDUE')) {
                // ... send reminders logic ...
                // Refactoring to keep the existing reminder sending logic structure
                // Ideally we extract "sendReminder(client, cycle)" function
            }
        }

        // Re-fetching clients due TODAY for the specific reminder usage to match previous logic flow simply
        // Or better, just process reminders in the loop above?
        // Let's stick to the previous file structure to minimize diff risk, but use the Loop above to create cycles.

        // Original Logic for sending reminders:
        const clientsDue = allClients.filter(c => c.dueDay === currentDay);

        console.log(`Found ${clientsDue.length} clients due today.`);

        for (const client of clientsDue) {
            // 2. Check/Create Audit Cycle for this month
            // We want to see if they already submitted
            let cycle = await prisma.auditCycle.findUnique({
                where: {
                    clientId_month: {
                        clientId: client.id,
                        month: currentMonth
                    }
                }
            });

            // If no cycle exists, create one (PENDING)
            if (!cycle) {
                cycle = await prisma.auditCycle.create({
                    data: {
                        clientId: client.id,
                        month: currentMonth,
                        dueDate: today, // Simplification: due date is today
                        status: 'PENDING'
                    }
                });
            }

            // 3. If Pending, Send Reminders
            if (cycle.status === 'PENDING' || cycle.status === 'OVERDUE') {
                const message = `Hello ${client.name}, this is a reminder to submit your audit documents for ${today.toLocaleString('default', { month: 'long' })} via WhatsApp or Email.`;

                // --- SEND WHATSAPP ---
                const waSent = await sendWhatsAppMessage(client.whatsappNumber, message);
                await prisma.reminderLog.create({
                    data: {
                        clientId: client.id,
                        auditCycleId: cycle.id,
                        channel: 'WHATSAPP',
                        status: waSent ? 'SENT' : 'FAILED'
                    }
                });

                // --- SEND EMAIL ---
                const emailSent = await sendReminderEmail(client.email, 'Urgent: Audit Documents Required', message);
                await prisma.reminderLog.create({
                    data: {
                        clientId: client.id,
                        auditCycleId: cycle.id,
                        channel: 'EMAIL',
                        status: emailSent ? 'SENT' : 'FAILED'
                    }
                });
            }
        }
        // 4. Check for Overdue Bills (Catch-up)
        // Find any PENDING bill where dueDate < START OF TODAY
        // Meaning the due date was yesterday or earlier.
        const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());

        const overdueUpdate = await prisma.auditCycle.updateMany({
            where: {
                status: 'PENDING',
                dueDate: {
                    lt: startOfToday
                }
            },
            data: {
                status: 'OVERDUE'
            }
        });

        if (overdueUpdate.count > 0) {
            console.log(`⚠️ Marked ${overdueUpdate.count} pending bills as OVERDUE.`);
        }

        console.log('✅ Daily Run Complete.');
    } catch (error) {
        console.error('Error in daily reminders:', error);
    }
};
