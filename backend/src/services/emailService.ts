import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.ethereal.email',
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: false, // true for 465, false for other ports
    auth: {
        user: process.env.SMTP_USER || 'ethereal_user',
        pass: process.env.SMTP_PASS || 'ethereal_pass',
    },
    connectionTimeout: 10000, // 10s
    greetingTimeout: 10000,
    socketTimeout: 10000,
});

console.log('--- Email Service Config ---');
console.log('Host:', process.env.SMTP_HOST ? process.env.SMTP_HOST : 'FALLBACK (ethereal)');
console.log('User:', process.env.SMTP_USER);
console.log('Port:', process.env.SMTP_PORT);
console.log('From:', process.env.SMTP_FROM);
console.log('----------------------------');

export const sendOtpEmail = async (email: string, otp: string) => {
    const mailOptions = {
        from: process.env.SMTP_FROM || '"Audit App" <no-reply@auditapp.com>',
        to: email,
        subject: 'Your Password Reset OTP',
        text: `Your OTP for password reset is: ${otp}. It expires in 10 minutes.`,
        html: `<p>Your OTP for password reset is: <b>${otp}</b></p><p>It expires in 10 minutes.</p>`,
    };

    try {
        if (!process.env.SMTP_HOST) {
            console.log('---------------------------------------------------');
            console.log(`[DEV MODE] Mock sending email to ${email}`);
            console.log(`[DEV MODE] OTP: ${otp}`);
            console.log('---------------------------------------------------');
            return;
        }

        console.log(`Attempting to send email via ${process.env.SMTP_HOST}...`);
        const info = await transporter.sendMail(mailOptions);
        console.log('✅ Message sent: %s', info.messageId);
        console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));
    } catch (error: any) {
        console.error('❌ Error sending email:', error);
        if (error.code === 'EAUTH') {
            console.error('👉 Check your SMTP_USER and SMTP_PASS. Auth failed.');
        }
        // Fallback for dev if SMTP fails but we want to proceed
        console.log(`[FALLBACK] OTP for ${email}: ${otp}`);
    }
};
