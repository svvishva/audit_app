import { Request, Response } from 'express';
import prisma from '../prisma/client';
import { hashPassword, comparePassword } from '../utils/hash';

import { generateToken } from '../utils/jwt';
import { sendOtpEmail } from '../services/emailService';
import crypto from 'crypto';


export const register = async (req: Request, res: Response): Promise<void> => {
    try {
        const { email, password, fullName, companyName } = req.body;

        if (!email || !password || !fullName || !companyName) {
            res.status(400).json({ error: 'All fields are required' });
            return;
        }

        // Check if user exists
        const existing = await prisma.user.findUnique({ where: { email } });
        if (existing) {
            res.status(400).json({ error: 'User already exists' });
            return;
        }

        const passwordHash = await hashPassword(password);

        const user = await prisma.user.create({
            data: {
                email,
                passwordHash,
                fullName,
                companyName
            }
        });

        const token = generateToken({ id: user.id, email: user.email });

        res.status(201).json({ user: { id: user.id, email: user.email, fullName: user.fullName, companyName: user.companyName }, token });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error' });
    }
};

export const login = async (req: Request, res: Response): Promise<void> => {
    try {
        const { email, password } = req.body;
        console.log(`🔑 Login attempt for: ${email}`);

        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) {
            console.log('❌ Login failed: User not found');
            res.status(400).json({ error: 'Invalid credentials' });
            return;
        }

        console.log('👤 User found, checking password...');
        const isValid = await comparePassword(password, user.passwordHash);
        if (!isValid) {
            console.log('❌ Login failed: Invalid password');
            res.status(400).json({ error: 'Invalid credentials' });
            return;
        }

        console.log('✅ Password valid, generating token...');
        const token = generateToken({ id: user.id, email: user.email });
        console.log('🎉 Login successful, returning token.');

        res.json({ user: { id: user.id, email: user.email, fullName: user.fullName, companyName: user.companyName }, token });
    } catch (error) {
        console.error('❌ Login Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

export const sendOtp = async (req: Request, res: Response): Promise<void> => {
    try {
        const { email } = req.body;

        if (!email) {
            res.status(400).json({ error: 'Email is required' });
            return;
        }

        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) {
            res.status(404).json({ error: 'User not found' });
            return;
        }

        // Generate 6 digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();

        // Save to DB (valid for 10 mins)
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

        await prisma.otp.create({
            data: {
                email,
                code: otp,
                expiresAt
            }
        });

        await sendOtpEmail(email, otp);

        res.json({ message: 'OTP sent successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error' });
    }
};

export const changePassword = async (req: Request, res: Response): Promise<void> => {
    try {
        const { email, otp, newPassword } = req.body;

        if (!email || !otp || !newPassword) {
            res.status(400).json({ error: 'All fields are required' });
            return;
        }

        // Verify OTP
        const validOtp = await prisma.otp.findFirst({
            where: {
                email,
                code: otp,
                expiresAt: { gt: new Date() }
            },
            orderBy: { createdAt: 'desc' }
        });

        if (!validOtp) {
            res.status(400).json({ error: 'Invalid or expired OTP' });
            return;
        }

        // Update Password
        const passwordHash = await hashPassword(newPassword);

        await prisma.user.update({
            where: { email },
            data: { passwordHash }
        });

        // Clean up used OTPs
        await prisma.otp.deleteMany({ where: { email } });

        res.json({ message: 'Password updated successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error' });
    }
};

export const forgotPassword = async (req: Request, res: Response): Promise<void> => {
    try {
        const { email } = req.body;

        if (!email) {
            res.status(400).json({ error: 'Email is required' });
            return;
        }

        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) {
            res.json({ message: 'If you have an account, an OTP has been sent.' });
            return;
        }

        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const tokenHash = await hashPassword(otp);
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

        await prisma.passwordResetToken.upsert({
            where: { email },
            update: { tokenHash, expiresAt },
            create: { email, tokenHash, expiresAt }
        });

        await sendOtpEmail(email, otp);

        res.json({ message: 'If you have an account, an OTP has been sent.' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error' });
    }
};

export const resetPassword = async (req: Request, res: Response): Promise<void> => {
    try {
        const { email, otp, newPassword } = req.body;

        if (!email || !otp || !newPassword) {
            res.status(400).json({ error: 'All fields are required' });
            return;
        }

        const resetToken = await prisma.passwordResetToken.findUnique({
            where: { email }
        });

        if (!resetToken) {
            res.status(400).json({ error: 'Invalid or expired OTP' });
            return;
        }

        if (new Date() > resetToken.expiresAt) {
            await prisma.passwordResetToken.delete({ where: { email } });
            res.status(400).json({ error: 'OTP expired' });
            return;
        }

        const isValid = await comparePassword(otp, resetToken.tokenHash);

        if (!isValid) {
            res.status(400).json({ error: 'Invalid OTP' });
            return;
        }

        const passwordHash = await hashPassword(newPassword);

        await prisma.user.update({
            where: { email },
            data: { passwordHash }
        });

        await prisma.passwordResetToken.delete({ where: { email } });

        res.json({ message: 'Password reset successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error' });
    }
};

export const verifyOtp = async (req: Request, res: Response): Promise<void> => {
    try {
        const { email, otp } = req.body;

        if (!email || !otp) {
            res.status(400).json({ error: 'Email and OTP are required' });
            return;
        }

        const resetToken = await prisma.passwordResetToken.findUnique({
            where: { email }
        });

        if (!resetToken) {
            res.status(200).json({ valid: false, message: 'Invalid OTP' });
            return;
        }

        if (new Date() > resetToken.expiresAt) {
            res.status(200).json({ valid: false, message: 'OTP Expired' });
            return;
        }

        const isValid = await comparePassword(otp, resetToken.tokenHash);

        if (!isValid) {
            res.status(200).json({ valid: false, message: 'Invalid OTP' });
            return;
        }

        res.json({ valid: true });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error' });
    }
};

export const updateProfileImage = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = (req as any).user.userId;

        if (!req.file) {
            res.status(400).json({ error: 'No image file provided' });
            return;
        }

        const profileImage = `/uploads/profiles/${req.file.filename}`;

        const updatedUser = await prisma.user.update({
            where: { id: userId },
            data: { profileImage }
        });

        res.json({
            message: 'Profile image updated',
            profileImageUrl: updatedUser.profileImage, // Keeping response key as profileImageUrl for frontend compatibility if needed
            user: {
                id: updatedUser.id,
                email: updatedUser.email,
                fullName: updatedUser.fullName,
                companyName: updatedUser.companyName,
                profileImage: updatedUser.profileImage
            }
        });

    } catch (error) {
        console.error('Error updating profile image:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

export const getMe = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = (req as any).user.userId;
        const user = await prisma.user.findUnique({
            where: { id: userId }
        });

        if (!user) {
            res.status(404).json({ error: 'User not found' });
            return;
        }

        res.json({
            id: user.id,
            email: user.email,
            fullName: user.fullName,
            companyName: user.companyName,
            profileImage: user.profileImage
        });
    } catch (error) {
        console.error('Error fetching profile:', error);
        res.status(500).json({ error: 'Server error' });
    }
};
