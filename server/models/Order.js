import mongoose from 'mongoose';

export const ORDER_STATUSES = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
export const PAYMENT_STATUSES = ['Pending', 'Paid', 'Failed', 'Refunded'];

const orderSchema = new mongoose.Schema(
  {
    orderId: { type: String, unique: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    items: [
      {
        _id: false,
        product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
        name: String,
        image: String,
        price: Number,
        qty: Number,
      },
    ],
    customer: {
      fullName: String,
      phone: String,
      email: String,
      address: String,
      city: String,
      instructions: String,
    },
    paymentMethod: { type: String, enum: ['COD', 'Online'], required: true },
    paymentStatus: { type: String, enum: PAYMENT_STATUSES, default: 'Pending' },
    stripeSessionId: String,
    paidAt: Date,
    status: { type: String, enum: ORDER_STATUSES, default: 'Pending' },
    itemsTotal: Number,
    deliveryCharge: Number,
    total: Number,
  },
  { timestamps: true }
);

export default mongoose.model('Order', orderSchema);