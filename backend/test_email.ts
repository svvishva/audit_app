import { sendOtpEmail } from './src/services/emailService';

async function main() {
    console.log('🧪 Testing Email Service...');
    const targetEmail = 'sunilvishva1837@gmail.com';
    const otp = '123456';

    console.log(`Target: ${targetEmail}`);

    try {
        await sendOtpEmail(targetEmail, otp);
        console.log('✅ Test script finished execution.');
    } catch (e) {
        console.error('❌ Test script failed:', e);
    }
}

main();
