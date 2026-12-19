import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: String,
    rating: { type: Number, min: 1, max: 5, required: true },
    comment: { type: String, required: true, maxlength: 1000 },
  },
  { timestamps: true }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    brand: { type: String, required: true, trim: true },
    type: { type: String, enum: ['guitar', 'accessory'], required: true },
    category: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    offerPercent: { type: Number, default: 0, min: 0, max: 90 },
    stock: { type: Number, default: 0, min: 0 },
    sold: { type: Number, default: 0 },
    images: [String],
    description: { type: String, default: '' },
    material: { type: String, default: '' },
    quality: { type: String, default: '' },
    specs: { type: Map, of: String, default: {} },
    featured: { type: Boolean, default: false },
    recommended: { type: Boolean, default: false },
    reviews: [reviewSchema],
    rating: { type: Number, default: 0 },
    numReviews: { type: Number, default: 0 },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

productSchema.virtual('salePrice').get(function () {
  return Math.round(this.price * (1 - (this.offerPercent || 0) / 100));
});

productSchema.virtual('isNew').get(function () {
  return Date.now() - new Date(this.createdAt).getTime() < 30 * 24 * 3600 * 1000;
});

productSchema.index({ name: 'text', brand: 'text', category: 'text' });

export default mongoose.model('Product', productSchema);
