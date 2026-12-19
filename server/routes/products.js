import { Router } from 'express';
import mongoose from 'mongoose';
import Product from '../models/Product.js';
import { protect } from '../middleware/auth.js';

const r = Router();
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

r.get('/', async (req, res) => {
  const { type, category, brand, search, minPrice, maxPrice, inStock, flag, sort = 'newest' } = req.query;
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const limit = Math.min(48, parseInt(req.query.limit) || 12);
  const q = {};
  if (type) q.type = type;
  if (category) q.category = category;
  if (brand) q.brand = brand;
  if (search) {
    const rx = new RegExp(esc(search.trim()), 'i');
    q.$or = [{ name: rx }, { brand: rx }, { category: rx }];
  }
  if (minPrice || maxPrice) {
    q.price = {};
    if (minPrice) q.price.$gte = Number(minPrice);
    if (maxPrice) q.price.$lte = Number(maxPrice);
  }
  if (inStock === 'true') q.stock = { $gt: 0 };
  if (['featured', 'recommended'].includes(flag)) q[flag] = true;
  if (flag === 'offers') q.offerPercent = { $gt: 0 };

  const sorts = {
    newest: { createdAt: -1 },
    popular: { sold: -1, rating: -1 },
    'price-asc': { price: 1 },
    'price-desc': { price: -1 },
  };
  const [products, total] = await Promise.all([
    Product.find(q).select('-reviews').sort(sorts[sort] || sorts.newest).skip((page - 1) * limit).limit(limit),
    Product.countDocuments(q),
  ]);
  res.json({ products, total, page, pages: Math.ceil(total / limit) });
});

r.get('/meta', async (req, res) => {
  const match = req.query.type ? { type: req.query.type } : {};
  const [brands, categories] = await Promise.all([
    Product.distinct('brand', match),
    Product.distinct('category', match),
  ]);
  res.json({ brands: brands.sort(), categories: categories.sort() });
});

r.get('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Product not found' });
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  const related = await Product.find({ _id: { $ne: product._id }, type: product.type, category: product.category })
    .select('-reviews').limit(4);
  res.json({ product, related });
});

r.post('/:id/reviews', protect, async (req, res) => {
  const rating = Number(req.body.rating);
  const comment = (req.body.comment || '').trim();
  if (!(rating >= 1 && rating <= 5) || !comment)
    return res.status(400).json({ message: 'Add a star rating and a short comment' });
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  if (product.reviews.some((x) => x.user.equals(req.user._id)))
    return res.status(409).json({ message: 'You have already reviewed this product' });
  product.reviews.push({ user: req.user._id, name: req.user.name, rating, comment });
  product.numReviews = product.reviews.length;
  product.rating = product.reviews.reduce((s, x) => s + x.rating, 0) / product.numReviews;
  await product.save();
  res.status(201).json({ product });
});

export default r;
