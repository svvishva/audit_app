import { Request, Response } from 'express';
import prisma from '../prisma/client';

const WEBHOOK_SECRET = process.env.N8N_WEBHOOK_SECRET || 'secret';

const validateWebhook = (req: Request): boolean => {
    const token = req.headers['x-webhook-secret'];
    return token === WEBHOOK_SECRET;
};

export const handleN8nUpdate = async (req: Request, res: Response): Promise<void> => {
    if (!validateWebhook(req)) {
        res.status(403).json({ error: 'Forbidden' });
        return;
    }

    try {
        const { action, ...data } = req.body;
        // console.log('Webhook received:', action, data);

        if (action === 'UPDATE_CYCLE_STATUS') {
            const { cycleId, status } = data;
            await prisma.auditCycle.update({
                where: { id: cycleId },
                data: { status }
            });
        } else if (action === 'LOG_REMINDER') {
            const { clientId, cycleId, channel, messageId } = data;
            await prisma.reminderLog.create({
                data: {
                    clientId,
                    auditCycleId: cycleId,
                    channel,
                    messageId
                }
            });
        }

        res.json({ success: true });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Webhook processing failed' });
    }
};
