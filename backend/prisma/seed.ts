import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    const email = 'test@example.com';
    const passwordRaw = 'password123';
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(passwordRaw, salt);

    // 1. Create or Update Auditor (User)
    const user = await prisma.user.upsert({
        where: { email },
        update: {},
        create: {
            email,
            passwordHash,
            fullName: 'Test Auditor',
            companyName: 'Test Audit Firm',
        },
    });

    console.log({ user });

    // 2. Create a Client for the Auditor
    const clientEmail = 'client@example.com';
    const client = await prisma.client.upsert({
        where: { email: clientEmail },
        update: {},
        create: {
            auditorId: user.id,
            name: 'Test Client',
            companyName: 'Test Client Corp',
            email: clientEmail,
            whatsappNumber: '+1234567890',
            dueDay: 5, // 5th of every month
            timezone: 'Asia/Kolkata',
        },
    });

    console.log({ client });

    // 3. Create an Audit Cycle for the Client (Current Month)
    const today = new Date();
    const currentMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const dueDate = new Date(today.getFullYear(), today.getMonth(), client.dueDay);

    const auditCycle = await prisma.auditCycle.upsert({
        where: {
            clientId_month: {
                clientId: client.id,
                month: currentMonth,
            }
        },
        update: {},
        create: {
            clientId: client.id,
            month: currentMonth,
            dueDate: dueDate,
            status: 'PENDING',
        },
    });

    console.log({ auditCycle });
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
