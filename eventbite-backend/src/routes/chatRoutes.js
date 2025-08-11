import express from 'express';
import { authenticate } from '../middleware/auth.js';
import { getMessages, sendMessage } from '../controllers/chatController.js';

const router = express.Router();

router.get('/:peerId', authenticate, getMessages);
router.post('/:peerId', authenticate, sendMessage);

export default router;