import { Router } from 'express';
import { OAuth2Client } from 'google-auth-library';
import User from '../models/User.js';
import { protect, signToken } from '../middleware/auth.js';

const r = Router();
const emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const publicUser = (u) => ({
  _id: u._id, name: u.name, email: u.email, role: u.role,
  phone: u.phone, address: u.address, city: u.city, avatar: u.avatar,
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
  if (user && !user.password)
    return res.status(400).json({ message: 'This account uses Google sign-in. Choose "Continue with Google".' });
  if (!user || !(await user.matchPassword(password || '')))
    return res.status(401).json({ message: 'Email or password is incorrect' });
  res.json({ token: signToken(user._id), user: publicUser(user) });
});

// Sign in / sign up with Google. The ID token is verified on the server against our Google client ID.
r.post('/google', async (req, res) => {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) return res.status(503).json({ message: 'Google sign-in is not configured on the server' });
  const { credential } = req.body;
  if (!credential) return res.status(400).json({ message: 'Missing Google credential' });

  let payload;
  try {
    const ticket = await new OAuth2Client(clientId).verifyIdToken({ idToken: credential, audience: clientId });
    payload = ticket.getPayload();
  } catch {
    return res.status(401).json({ message: 'Google sign-in could not be verified. Please try again.' });
  }
  if (!payload?.email || !payload.email_verified)
    return res.status(401).json({ message: 'Your Google email is not verified' });

  const email = payload.email.toLowerCase();
  let user = await User.findOne({ email });
  if (!user) {
    user = await User.create({
      name: payload.name || email.split('@')[0],
      email,
      googleId: payload.sub,
      avatar: payload.picture || '',
      role: 'customer',
    });
  } else if (!user.googleId) {
    user.googleId = payload.sub; // link Google to the existing account with the same verified email
    if (!user.avatar && payload.picture) user.avatar = payload.picture;
    await user.save();
  }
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