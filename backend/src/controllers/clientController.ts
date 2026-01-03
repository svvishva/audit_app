import { Request, Response } from 'express';
import prisma from '../prisma/client';

// Extend Request to include user (from auth middleware)
interface AuthRequest extends Request {
    user?: {
        id: string;
        email: string;
    };
}

export const createClient = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            res.status(401).json({ error: 'Unauthorized' });
            return;
        }

        const { name, companyName, email, whatsappNumber, dueDay, reminderFrequency } = req.body;

        // Basic Validation
        if (!name || !email || !whatsappNumber || !dueDay) {
            res.status(400).json({ error: 'Name, email, whatsapp number, and due day are required' });
            return;
        }

        const newClient = await prisma.client.create({
            data: {
                auditorId: userId,
                name,
                companyName: companyName || '',
                email,
                whatsappNumber,
                dueDay: parseInt(dueDay as string),
                reminderFrequency: reminderFrequency || 'DAILY',
            },
        });

        // Instant Update: Create AuditCycle for current month
        const now = new Date();
        const dueDayInt = parseInt(dueDay as string);

        // Date objects
        const cycleDueDate = new Date(now.getFullYear(), now.getMonth(), dueDayInt); // e.g. Oct 15
        const cycleMonth = new Date(now.getFullYear(), now.getMonth(), 1); // First day of month

        // If today is past the due date, it's OVERDUE. 
        // If today is before, it's PENDING.
        // If today is 31st and due date is 5th -> Overdue.
        // If today is 1st and due date is 5th -> Pending.

        let status: 'PENDING' | 'OVERDUE' = 'PENDING';
        if (now.getDate() > dueDayInt) {
            status = 'OVERDUE';
        }

        await prisma.auditCycle.create({
            data: {
                clientId: newClient.id,
                month: cycleMonth,
                status: status,
                dueDate: cycleDueDate
            }
        });

        res.status(201).json(newClient);
    } catch (error: any) {
        if (error.code === 'P2002') { // Prisma unique constraint error
            res.status(400).json({ error: 'Client with this email or WhatsApp already exists' });
        } else {
            console.error('Error creating client:', error);
            res.status(500).json({ error: 'Server error' });
        }
    }
};

export const getClients = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            res.status(401).json({ error: 'Unauthorized' });
            return;
        }

        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

        const clients = await prisma.client.findMany({
            where: { auditorId: userId },
            orderBy: { createdAt: 'desc' },
            include: {
                auditCycles: {
                    where: {
                        month: {
                            gte: startOfMonth,
                            lte: endOfMonth
                        }
                    },
                    select: {
                        status: true
                    }
                }
            }
        });

        res.json(clients);
    } catch (error) {
        console.error('Error fetching clients:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

export const updateClient = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        const userId = req.user?.id;

        // Ensure client belongs to user
        const existing = await prisma.client.findUnique({ where: { id } });
        if (!existing || existing.auditorId !== userId) {
            res.status(404).json({ error: 'Client not found' });
            return;
        }

        const updateData = req.body;
        // Prevent updating auditorId
        delete updateData.auditorId;

        if (updateData.dueDay) updateData.dueDay = parseInt(updateData.dueDay);

        const updated = await prisma.client.update({
            where: { id },
            data: updateData
        });

        res.json(updated);
    } catch (error) {
        console.error('Error updating client:', error);
        res.status(500).json({ error: 'Server error' });
    }
}

export const deleteClient = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        const userId = req.user?.id;

        const existing = await prisma.client.findUnique({ where: { id } });
        if (!existing || existing.auditorId !== userId) {
            res.status(404).json({ error: 'Client not found' });
            return;
        }

        await prisma.client.delete({ where: { id } });
        res.json({ message: 'Client deleted successfully' });
    } catch (error) {
        console.error('Error deleting client:', error);
        res.status(500).json({ error: 'Server error' });
    }
}
