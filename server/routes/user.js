import { Router } from 'express';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Product from '../models/Product.js';
import { protect } from '../middleware/auth.js';

const r = Router();
r.use(protect);

const cartOf = async (id) => {
  const u = await User.findById(id).populate({ path: 'cart.product', select: '-reviews' });
  return u.cart.filter((c) => c.product).map((c) => ({ product: c.product, qty: c.qty }));
};
const wishOf = async (id) => (await User.findById(id).populate({ path: 'wishlist', select: '-reviews' })).wishlist;
const validId = (req, res, next) =>
  mongoose.isValidObjectId(req.params.id || req.body.productId) ? next() : res.status(400).json({ message: 'Invalid product' });

/* ---------- Wishlist ---------- */
r.get('/wishlist', async (req, res) => res.json({ wishlist: await wishOf(req.user._id) }));

r.post('/wishlist/:id', validId, async (req, res) => {
  if (!(await Product.exists({ _id: req.params.id }))) return res.status(404).json({ message: 'Product not found' });
  await User.updateOne({ _id: req.user._id }, { $addToSet: { wishlist: req.params.id } });
  res.json({ wishlist: await wishOf(req.user._id) });
});

r.delete('/wishlist/:id', validId, async (req, res) => {
  await User.updateOne({ _id: req.user._id }, { $pull: { wishlist: req.params.id } });
  res.json({ wishlist: await wishOf(req.user._id) });
});

/* ---------- Cart ---------- */
r.get('/cart', async (req, res) => res.json({ cart: await cartOf(req.user._id) }));

r.post('/cart', validId, async (req, res) => {
  const qty = Math.max(1, parseInt(req.body.qty) || 1);
  const product = await Product.findById(req.body.productId);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  if (product.stock < 1) return res.status(400).json({ message: 'This product is out of stock' });
  const user = await User.findById(req.user._id);
  const line = user.cart.find((c) => c.product.equals(product._id));
  const next = Math.min((line?.qty || 0) + qty, product.stock);
  if (line) line.qty = next;
  else user.cart.push({ product: product._id, qty: next });
  await user.save();
  res.json({ cart: await cartOf(req.user._id) });
});

r.put('/cart/:id', validId, async (req, res) => {
  const product = await Product.findById(req.params.id);
  const user = await User.findById(req.user._id);
  const line = user.cart.find((c) => c.product.equals(req.params.id));
  if (!product || !line) return res.status(404).json({ message: 'Item not in cart' });
  const qty = parseInt(req.body.qty);
  if (!(qty >= 1)) return res.status(400).json({ message: 'Quantity must be at least 1' });
  line.qty = Math.min(qty, product.stock || 1);
  await user.save();
  res.json({ cart: await cartOf(req.user._id) });
});

r.delete('/cart/:id', validId, async (req, res) => {
  await User.updateOne({ _id: req.user._id }, { $pull: { cart: { product: req.params.id } } });
  res.json({ cart: await cartOf(req.user._id) });
});

export default r;
