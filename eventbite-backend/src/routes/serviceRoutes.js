import express from 'express';
import { listServices, getServiceById, createService } from '../controllers/serviceController.js';
import { authenticate, requireRoles } from '../middleware/auth.js';

const router = express.Router();

router.get('/', listServices);
router.get('/:id', getServiceById);
router.post('/', authenticate, requireRoles('provider', 'admin'), createService);

export default router;