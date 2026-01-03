import { Router } from 'express';
import { createClient, getClients, updateClient, deleteClient } from '../controllers/clientController';
import { authenticateToken } from '../middleware/authMiddleware';

const router = Router();

// All routes require authentication
router.use(authenticateToken);

router.post('/', createClient);
router.get('/', getClients);
router.patch('/:id', updateClient);
router.delete('/:id', deleteClient);

export default router;
