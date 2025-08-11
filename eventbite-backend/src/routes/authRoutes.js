import express from 'express';
import { register, login, me } from '../controllers/authController.js';
import { authenticate } from '../middleware/auth.js';
import { registerValidator, loginValidator } from '../validators/authValidators.js';
import { handleValidation } from '../middleware/validation.js';

const router = express.Router();

router.post('/register', registerValidator, handleValidation, register);
router.post('/login', loginValidator, handleValidation, login);
router.get('/me', authenticate, me);

export default router;