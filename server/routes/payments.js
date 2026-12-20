import { Router } from 'express';
import Stripe from 'stripe';
import Order from '../models/Order.js';
import { protect } from '../middleware/auth.js';

let stripeClient;
const getStripe = () => {
  if (!process.env.STRIPE_SECRET_KEY) return null;
  return (stripeClient ||= new Stripe(process.env.STRIPE_SECRET_KEY));
};

// Prices are stored in BDT. Stripe charges in STRIPE_CURRENCY (default usd).
// For usd/eur etc. we divide by BDT_PER_UNIT (default 120). If your Stripe account can charge in bdt, set STRIPE_CURRENCY=bdt.
const currency = () => (process.env.STRIPE_CURRENCY || 'usd').toLowerCase();
const toMinor = (bdt) => {
  if (currency() === 'bdt') return Math.round(bdt * 100);
  const rate = Number(process.env.BDT_PER_UNIT) || 120;
  return Math.round((bdt / rate) * 100);
};

// Idempotent: safe to call from both the webhook and the verify endpoint.
async function markPaid(order, session) {
  if (order.paymentStatus === 'Paid') return order;
  if (session.amount_total !== toMinor(order.total)) {
    console.error(`Stripe amount mismatch for ${order.orderId}: ${session.amount_total} vs ${toMinor(order.total)}`);
    return order;
  }
  order.paymentStatus = 'Paid';
  order.stripeSessionId = session.id;
  order.paidAt = new Date();
  if (order.status === 'Pending') order.status = 'Confirmed';
  await order.save();
  return order;
}

/* Stripe calls this URL. It is mounted in server.js BEFORE express.json() because Stripe needs the raw body. */
export async function webhook(req, res) {
  const stripe = getStripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !secret) return res.status(503).send('Stripe webhook is not configured');

  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, req.headers['stripe-signature'], secret);
  } catch (e) {
    return res.status(400).send(`Webhook error: ${e.message}`);
  }

  const session = event.data.object;
  const orderId = session?.metadata?.orderId;
  if (orderId) {
    const order = await Order.findOne({ orderId });
    if (order) {
      if (['checkout.session.completed', 'checkout.session.async_payment_succeeded'].includes(event.type) && session.payment_status === 'paid')
        await markPaid(order, session);
      if (event.type === 'checkout.session.async_payment_failed' && order.paymentStatus === 'Pending') {
        order.paymentStatus = 'Failed';
        await order.save();
      }
    }
  }
  res.json({ received: true });
}

const r = Router();
r.use(protect);

// Create a Stripe Checkout session for one of the user's own unpaid online orders
r.post('/checkout-session', async (req, res) => {
  const stripe = getStripe();
  if (!stripe) return res.status(503).json({ message: 'Online payment is not available right now' });

  const order = await Order.findOne({ orderId: req.body.orderId, user: req.user._id });
  if (!order) return res.status(404).json({ message: 'Order not found' });
  if (order.paymentMethod !== 'Online') return res.status(400).json({ message: 'This order is set to cash on delivery' });
  if (order.paymentStatus === 'Paid') return res.status(400).json({ message: 'This order is already paid' });
  if (order.status === 'Cancelled') return res.status(400).json({ message: 'This order was cancelled' });

  const client = process.env.CLIENT_URL || 'http://localhost:5173';
  const summary = order.items.map((i) => `${i.name} x ${i.qty}`).join(', ').slice(0, 480);
  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    customer_email: order.customer.email,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: currency(),
          unit_amount: toMinor(order.total),
          product_data: { name: `Guitar Haven order ${order.orderId}`, description: summary },
        },
      },
    ],
    metadata: { orderId: order.orderId },
    success_url: `${client}/order/${order.orderId}?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${client}/order/${order.orderId}?payment=cancelled`,
  });
  res.json({ url: session.url });
});

// After Stripe redirects back, confirm with Stripe directly (works even without the webhook, e.g. on localhost)
r.get('/verify', async (req, res) => {
  const stripe = getStripe();
  if (!stripe) return res.status(503).json({ message: 'Online payment is not available right now' });
  const session = await stripe.checkout.sessions.retrieve(String(req.query.session_id || ''));
  const order = await Order.findOne({ orderId: session.metadata?.orderId, user: req.user._id });
  if (!order) return res.status(404).json({ message: 'Order not found' });
  if (session.payment_status === 'paid') await markPaid(order, session);
  res.json({ paid: order.paymentStatus === 'Paid', order });
});

export default r;