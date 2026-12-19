import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import Product from '../models/Product.js';
import Order, { ORDER_STATUSES, PAYMENT_STATUSES } from '../models/Order.js';
import User from '../models/User.js';
import { protect, adminOnly } from '../middleware/auth.js';

const r = Router();
r.use(protect, adminOnly); // every route below is admin-only, enforced on the server

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'uploads');
const upload = multer({
  storage: multer.diskStorage({
    destination: dir,
    filename: (_, f, cb) => cb(null, `${Date.now()}-${Math.round(Math.random() * 1e6)}${path.extname(f.originalname).toLowerCase()}`),
  }),
  limits: { fileSize: 5 * 1024 * 1024, files: 6 },
  fileFilter: (_, f, cb) => cb(/^image\/(jpeg|png|webp|gif)$/.test(f.mimetype) ? null : new Error('Only image files are allowed'), true),
});

const pick = (b) => {
  const out = {};
  ['name', 'brand', 'type', 'category', 'description', 'material', 'quality'].forEach((k) => b[k] !== undefined && (out[k] = b[k]));
  ['price', 'stock', 'offerPercent'].forEach((k) => b[k] !== undefined && b[k] !== '' && (out[k] = Number(b[k])));
  ['featured', 'recommended'].forEach((k) => b[k] !== undefined && (out[k] = b[k] === true || b[k] === 'true'));
  if (b.specs !== undefined) {
    try { out.specs = typeof b.specs === 'string' ? JSON.parse(b.specs || '{}') : b.specs; } catch { out.specs = {}; }
  }
  return out;
};

/* ---------- Stats ---------- */
r.get('/stats', async (_, res) => {
  const [users, products, orders, revenueAgg, pending, lowStock, recent] = await Promise.all([
    User.countDocuments({ role: 'customer' }),
    Product.countDocuments(),
    Order.countDocuments(),
    Order.aggregate([{ $match: { paymentStatus: 'Paid', status: { $ne: 'Cancelled' } } }, { $group: { _id: null, sum: { $sum: '$total' } } }]),
    Order.countDocuments({ status: 'Pending' }),
    Product.find({ stock: { $lte: 5 } }).select('name stock').sort({ stock: 1 }).limit(8),
    Order.find().sort({ createdAt: -1 }).limit(5),
  ]);
  res.json({ users, products, orders, revenue: revenueAgg[0]?.sum || 0, pending, lowStock, recent });
});

/* ---------- Products ---------- */
r.get('/products', async (_, res) => res.json({ products: await Product.find().select('-reviews').sort({ createdAt: -1 }) }));

r.post('/products', upload.array('images', 6), async (req, res) => {
  const data = pick(req.body);
  const urls = (req.body.imageUrls || '').split(/[\n,]/).map((s) => s.trim()).filter(Boolean);
  data.images = [...urls, ...(req.files || []).map((f) => `/uploads/${f.filename}`)];
  try {
    res.status(201).json({ product: await Product.create(data) });
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

r.put('/products/:id', upload.array('images', 6), async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  Object.assign(product, pick(req.body));
  if (req.body.existingImages !== undefined || req.files?.length || req.body.imageUrls !== undefined) {
    const kept = (req.body.existingImages || '').split(',').map((s) => s.trim()).filter(Boolean);
    const urls = (req.body.imageUrls || '').split(/[\n,]/).map((s) => s.trim()).filter(Boolean);
    product.images = [...kept, ...urls, ...(req.files || []).map((f) => `/uploads/${f.filename}`)];
  }
  try {
    await product.save();
    res.json({ product });
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

r.delete('/products/:id', async (req, res) => {
  await Product.deleteOne({ _id: req.params.id });
  await User.updateMany({}, { $pull: { wishlist: req.params.id, cart: { product: req.params.id } } });
  res.json({ ok: true });
});

/* ---------- Orders ---------- */
r.get('/orders', async (_, res) => res.json({ orders: await Order.find().sort({ createdAt: -1 }).populate('user', 'name email') }));

r.put('/orders/:orderId', async (req, res) => {
  const order = await Order.findOne({ orderId: req.params.orderId });
  if (!order) return res.status(404).json({ message: 'Order not found' });
  const { status, paymentStatus } = req.body;
  if (status) {
    if (!ORDER_STATUSES.includes(status)) return res.status(400).json({ message: 'Invalid order status' });
    if (status === 'Cancelled' && order.status !== 'Cancelled')
      for (const i of order.items) await Product.updateOne({ _id: i.product }, { $inc: { stock: i.qty, sold: -i.qty } });
    if (order.status === 'Cancelled' && status !== 'Cancelled')
      return res.status(400).json({ message: 'A cancelled order cannot be reopened' });
    order.status = status;
    if (status === 'Delivered' && order.paymentMethod === 'COD' && order.paymentStatus === 'Pending') order.paymentStatus = 'Paid';
  }
  if (paymentStatus) {
    if (!PAYMENT_STATUSES.includes(paymentStatus)) return res.status(400).json({ message: 'Invalid payment status' });
    order.paymentStatus = paymentStatus;
  }
  await order.save();
  res.json({ order });
});

/* ---------- Customers ---------- */
r.get('/customers', async (_, res) => {
  const users = await User.find({ role: 'customer' }).sort({ createdAt: -1 }).lean();
  const counts = await Order.aggregate([{ $group: { _id: '$user', orders: { $sum: 1 }, spent: { $sum: '$total' } } }]);
  const map = Object.fromEntries(counts.map((c) => [String(c._id), c]));
  res.json({ customers: users.map((u) => ({ _id: u._id, name: u.name, email: u.email, phone: u.phone, createdAt: u.createdAt, orders: map[u._id]?.orders || 0, spent: map[u._id]?.spent || 0 })) });
});

export default r;
