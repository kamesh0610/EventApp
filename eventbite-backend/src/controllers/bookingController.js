import { Booking } from '../models/Booking.js';
import { Service } from '../models/Service.js';
import QRCode from 'qrcode';

export async function createBooking(req, res) {
  const { serviceId, eventDate, totalAmount, notes } = req.body;
  if (!serviceId || !eventDate || !totalAmount) return res.status(400).json({ message: 'serviceId, eventDate, totalAmount are required' });

  const service = await Service.findById(serviceId);
  if (!service) return res.status(404).json({ message: 'Service not found' });

  const booking = await Booking.create({
    customer: req.user._id || req.user.id,
    provider: service.provider,
    service: service._id,
    status: 'pending',
    eventDate: new Date(eventDate),
    totalAmount,
    notes,
  });

  res.status(201).json({ booking });
}

export async function updateBookingStatus(req, res) {
  const { id } = req.params;
  const { status } = req.body;
  const allowed = ['confirmed', 'rejected', 'cancelled', 'completed'];
  if (!allowed.includes(status)) return res.status(400).json({ message: 'Invalid status' });

  const booking = await Booking.findById(id);
  if (!booking) return res.status(404).json({ message: 'Booking not found' });

  // Only provider can update status for their booking, except customer can cancel
  const isProvider = String(booking.provider) === String(req.user._id || req.user.id);
  const isCustomer = String(booking.customer) === String(req.user._id || req.user.id);

  if (status === 'cancelled' && !isCustomer && req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
  if (status !== 'cancelled' && !isProvider && req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });

  booking.status = status;

  if (status === 'confirmed') {
    const qrPayload = JSON.stringify({ bookingId: booking._id.toString(), customer: booking.customer, provider: booking.provider, service: booking.service });
    booking.qrCodeDataUrl = await QRCode.toDataURL(qrPayload, { errorCorrectionLevel: 'M' });
  }

  await booking.save();
  res.json({ booking });
}

export async function myBookings(req, res) {
  const userId = req.user._id || req.user.id;
  const role = req.user.role;
  const filter = role === 'provider' ? { provider: userId } : { customer: userId };
  const bookings = await Booking.find(filter).populate('service').sort({ createdAt: -1 }).lean();
  res.json({ items: bookings });
}