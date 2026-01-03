import prisma from './prisma/client';

async function main() {
    const email = 'sivaraj70331@gmail.com';
    console.log(`Checking user: ${email}...`);
    const user = await prisma.user.findUnique({ where: { email } });

    if (user) {
        console.log('✅ User FOUND in database.');
        console.log('ID:', user.id);
    } else {
        console.log('❌ User NOT FOUND in database.');
    }
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
