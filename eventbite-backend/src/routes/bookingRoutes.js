import express from 'express';
import { authenticate, requireRoles } from '../middleware/auth.js';
import { createBooking, updateBookingStatus, myBookings } from '../controllers/bookingController.js';

const router = express.Router();

router.post('/', authenticate, requireRoles('customer', 'admin'), createBooking);
router.patch('/:id/status', authenticate, updateBookingStatus);
router.get('/me', authenticate, myBookings);

export default router;