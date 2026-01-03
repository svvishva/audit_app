import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkData() {
    try {
        console.log('--- USERS ---');
        const users = await prisma.user.findMany();
        users.forEach(u => console.log(`ID: ${u.id} | Email: ${u.email} | Name: ${u.fullName}`));

        console.log('\n--- CLIENTS ---');
        const clients = await prisma.client.findMany();
        if (clients.length === 0) {
            console.log('No clients found in the database.');
        } else {
            clients.forEach(c => console.log(`ID: ${c.id} | Name: ${c.name} | AuditorID: ${c.auditorId}`));
        }
    } catch (e) {
        console.error('Error:', e);
    } finally {
        await prisma.$disconnect();
    }
}

checkData();
