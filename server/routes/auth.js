import { Router } from 'express';
import User from '../models/User.js';
import { protect, signToken } from '../middleware/auth.js';

const r = Router();
const emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const publicUser = (u) => ({
  _id: u._id, name: u.name, email: u.email, role: u.role,
  phone: u.phone, address: u.address, city: u.city,
});

r.post('/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name?.trim() || !emailRx.test(email || '') || (password || '').length < 6)
    return res.status(400).json({ message: 'Enter a name, a valid email and a password of at least 6 characters' });
  if (await User.findOne({ email: email.toLowerCase() }))
    return res.status(409).json({ message: 'An account with this email already exists' });
  // role is always "customer" here, whatever the client sends
  const user = await User.create({ name, email, password, role: 'customer' });
  res.status(201).json({ token: signToken(user._id), user: publicUser(user) });
});

r.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: (email || '').toLowerCase() }).select('+password');
  if (!user || !(await user.matchPassword(password || '')))
    return res.status(401).json({ message: 'Email or password is incorrect' });
  res.json({ token: signToken(user._id), user: publicUser(user) });
});

r.get('/me', protect, (req, res) => res.json({ user: publicUser(req.user) }));

r.put('/profile', protect, async (req, res) => {
  const { name, phone, address, city } = req.body;
  if (name !== undefined && !name.trim()) return res.status(400).json({ message: 'Name cannot be empty' });
  Object.assign(req.user, {
    ...(name !== undefined && { name }),
    ...(phone !== undefined && { phone }),
    ...(address !== undefined && { address }),
    ...(city !== undefined && { city }),
  });
  await req.user.save();
  res.json({ user: publicUser(req.user) });
});

export default r;
