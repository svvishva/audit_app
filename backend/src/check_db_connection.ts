import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function check() {
    try {
        console.log('🔄 Attempting to connect to Prisma...');
        await prisma.$connect();
        console.log('✅ Connected to Database!');
        const count = await prisma.user.count();
        console.log(`📈 User count: ${count}`);
    } catch (e) {
        console.error('❌ Connection Failed:', e);
    } finally {
        await prisma.$disconnect();
    }
}

check();
