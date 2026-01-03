import { Request, Response } from 'express';
import prisma from '../prisma/client';

// Extend Request to include user (from auth middleware)
interface AuthRequest extends Request {
    user?: {
        id: string;
        email: string;
    };
}

export const getDashboardStats = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            res.status(401).json({ error: 'Unauthorized' });
            return;
        }

        const totalClients = await prisma.client.count({
            where: {
                auditorId: userId,
                status: 'ACTIVE'
            }
        });

        const pendingSubmissions = await prisma.auditCycle.count({
            where: {
                status: 'PENDING',
                client: { auditorId: userId }
            }
        });

        const overdueSubmissions = await prisma.auditCycle.count({
            where: {
                status: 'OVERDUE',
                client: { auditorId: userId }
            }
        });

        const submittedDocuments = await prisma.auditCycle.count({
            where: {
                status: 'SUBMITTED',
                client: { auditorId: userId }
            }
        });

        res.json({
            totalClients,
            pendingSubmissions,
            overdueSubmissions,
            submittedDocuments
        });
    } catch (error) {
        console.error('Error fetching dashboard stats:', error);
        res.status(500).json({ error: 'Server error' });
    }
};
