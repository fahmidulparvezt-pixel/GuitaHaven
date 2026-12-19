import { Router } from 'express';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';

const r = Router();
r.use(protect);

const FREE_DELIVERY_OVER = 50000;
const DELIVERY_CHARGE = 120;
const makeOrderId = () => `GH-${Date.now().toString(36).toUpperCase()}${Math.floor(Math.random() * 900 + 100)}`;

// Create order from the server-side cart. Prices and stock are always taken from the database.
r.post('/', async (req, res) => {
  const { customer = {}, paymentMethod } = req.body;
  const { fullName, phone, email, address, city, instructions = '' } = customer;
  if (![fullName, phone, email, address, city].every((v) => v && String(v).trim()))
    return res.status(400).json({ message: 'Please fill in all required delivery details' });
  if (!/^[+\d][\d\s-]{6,}$/.test(phone)) return res.status(400).json({ message: 'Enter a valid phone number' });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ message: 'Enter a valid email address' });
  if (!['COD', 'Online'].includes(paymentMethod)) return res.status(400).json({ message: 'Choose a payment method' });

  const user = await User.findById(req.user._id).populate('cart.product');
  const lines = user.cart.filter((c) => c.product);
  if (!lines.length) return res.status(400).json({ message: 'Your cart is empty' });

  // Reserve stock atomically, roll back if any line fails
  const reserved = [];
  for (const l of lines) {
    const ok = await Product.updateOne(
      { _id: l.product._id, stock: { $gte: l.qty } },
      { $inc: { stock: -l.qty, sold: l.qty } }
    );
    if (!ok.modifiedCount) {
      for (const x of reserved) await Product.updateOne({ _id: x.product._id }, { $inc: { stock: x.qty, sold: -x.qty } });
      return res.status(400).json({ message: `${l.product.name} does not have enough stock` });
    }
    reserved.push(l);
  }

  const items = lines.map((l) => ({
    product: l.product._id, name: l.product.name, image: l.product.images?.[0] || '',
    price: l.product.salePrice, qty: l.qty,
  }));
  const itemsTotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const deliveryCharge = itemsTotal >= FREE_DELIVERY_OVER ? 0 : DELIVERY_CHARGE;

  const order = await Order.create({
    orderId: makeOrderId(),
    user: user._id,
    items,
    customer: { fullName, phone, email, address, city, instructions },
    paymentMethod,
    // Never trust the client: an order is "Paid" only after a gateway callback or admin verification.
    paymentStatus: 'Pending',
    itemsTotal,
    deliveryCharge,
    total: itemsTotal + deliveryCharge,
  });
  user.cart = [];
  await user.save();
  res.status(201).json({ order });
});

r.get('/mine', async (req, res) => {
  res.json({ orders: await Order.find({ user: req.user._id }).sort({ createdAt: -1 }) });
});

r.get('/:orderId', async (req, res) => {
  const order = await Order.findOne({ orderId: req.params.orderId });
  if (!order || (!order.user.equals(req.user._id) && req.user.role !== 'admin'))
    return res.status(404).json({ message: 'Order not found' });
  res.json({ order });
});

r.put('/:orderId/cancel', async (req, res) => {
  const order = await Order.findOne({ orderId: req.params.orderId, user: req.user._id });
  if (!order) return res.status(404).json({ message: 'Order not found' });
  if (order.status !== 'Pending') return res.status(400).json({ message: 'Only pending orders can be cancelled' });
  order.status = 'Cancelled';
  await order.save();
  for (const i of order.items) await Product.updateOne({ _id: i.product }, { $inc: { stock: i.qty, sold: -i.qty } });
  res.json({ order });
});

export default r;
