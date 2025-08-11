import { User } from '../models/User.js';
import { signJwt } from '../utils/jwt.js';

export async function register(req, res) {
  const { name, email, phone, password, role } = req.body;
  if (!name) return res.status(400).json({ message: 'Name is required' });

  // Restrict role assignment; only allow provider if explicitly requested, admin not allowed here
  const normalizedRole = role === 'provider' ? 'provider' : 'customer';

  const exists = await User.findOne({ $or: [{ email }, { phone }] }).lean();
  if (exists) return res.status(409).json({ message: 'User already exists' });

  const user = await User.create({ name, email, phone, password, role: normalizedRole });
  const token = signJwt({ sub: user._id.toString(), role: user.role });
  return res.status(201).json({ token, user: { id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role } });
}

export async function login(req, res) {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: 'Email and password are required' });

  const user = await User.findOne({ email }).select('+password');
  if (!user) return res.status(401).json({ message: 'Invalid credentials' });

  const match = await user.comparePassword(password);
  if (!match) return res.status(401).json({ message: 'Invalid credentials' });

  const token = signJwt({ sub: user._id.toString(), role: user.role });
  return res.json({ token, user: { id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role } });
}

export async function me(req, res) {
  const user = req.user;
  return res.json({ user: { id: user._id || user.id, name: user.name, email: user.email, phone: user.phone, role: user.role } });
}