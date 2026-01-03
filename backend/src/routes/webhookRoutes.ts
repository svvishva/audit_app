import { Router } from 'express';
import { handleN8nUpdate } from '../controllers/webhookController';

const router = Router();

router.post('/n8n', handleN8nUpdate);

export default router;
