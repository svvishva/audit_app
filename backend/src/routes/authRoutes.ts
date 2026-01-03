import { Router } from 'express';
import { register, login, sendOtp, changePassword, forgotPassword, resetPassword, updateProfileImage, getMe, verifyOtp } from '../controllers/authController';
import { upload } from '../middleware/uploadMiddleware';
import { authenticateToken } from '../middleware/authMiddleware';

const router = Router();

router.post('/register', register);
router.post('/login', login);
// Authenticated Change Password
router.post('/send-otp', sendOtp);
router.post('/change-password', changePassword);
// Public Forgot Password
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.post('/verify-otp', verifyOtp);

// Protected Routes
router.post('/update-profile-image', authenticateToken, upload.single('profileImage'), updateProfileImage);
router.get('/me', authenticateToken, getMe);

export default router;
