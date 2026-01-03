import prisma from './prisma/client';

async function main() {
    console.log(`Checking all users...`);
    const users = await prisma.user.findMany();

    if (users.length > 0) {
        console.log(`✅ Found ${users.length} users:`);
        users.forEach(u => console.log(` - ${u.email} (${u.fullName})`));
    } else {
        console.log('❌ No users found in database.');
    }
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
