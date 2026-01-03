import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt';

interface AuthRequest extends Request {
    user?: any;
}

export const authenticateToken = (req: AuthRequest, res: Response, next: NextFunction): void => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        console.log('❌ [AuthMiddleware] No token provided in header:', authHeader);
        res.status(401).json({ error: 'Access denied' });
        return;
    }

    try {
        const decoded = verifyToken(token);
        // console.log('✅ [AuthMiddleware] Token verified:', decoded);
        req.user = decoded;
        next();
    } catch (err: any) {
        console.error('❌ [AuthMiddleware] Token verification failed:', err.message);
        res.status(403).json({ error: 'Invalid token' });
    }
};
