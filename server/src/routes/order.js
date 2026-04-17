import express from 'express';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import Order from '../models/Order.js';
import MenuItem from '../models/MenuItem.js';
import { protect, checkRole } from '../middleware/auth.js';
import { sendOrderConfirmationEmail } from '../utils/mailer.js';
import { io } from '../index.js';

const router = express.Router();
const razorpay = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });

// Create Razorpay order
router.post('/create-payment', protect, async (req, res) => {
  try {
    const { amount } = req.body;
    const options = { amount: amount * 100, currency: 'INR', receipt: `zaykaa_${Date.now()}` };
    const rzpOrder = await razorpay.orders.create(options);
    res.json({ orderId: rzpOrder.id, amount: rzpOrder.amount, currency: rzpOrder.currency, key: process.env.RAZORPAY_KEY_ID });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Place order after payment
router.post('/', protect, checkRole('customer'), async (req, res) => {
  try {
    const { items, chefId, deliveryDate, deliverySlot, deliveryAddress, specialInstructions, paymentId, razorpayOrderId, razorpaySignature } = req.body;
    // Verify Razorpay signature
    if (razorpayOrderId && razorpaySignature) {
      const body = razorpayOrderId + '|' + paymentId;
      const expected = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET).update(body).digest('hex');
      if (expected !== razorpaySignature) return res.status(400).json({ message: 'Payment verification failed' });
    }
    // Calculate total
    const menuItems = await MenuItem.find({ _id: { $in: items.map(i => i.menuItemId) } });
    let totalAmount = 0;
    const orderItems = items.map(item => {
      const mi = menuItems.find(m => m._id.toString() === item.menuItemId);
      const price = mi?.price || item.price;
      totalAmount += price * item.qty;
      return { menuItemId: item.menuItemId, title: mi?.title || item.title, price, qty: item.qty, image: mi?.image || '' };
    });
    const order = await Order.create({
      customerId: req.user._id, chefId, items: orderItems, totalAmount,
      deliveryDate: new Date(deliveryDate), deliverySlot, deliveryAddress, specialInstructions,
      paymentId: paymentId || '', razorpayOrderId: razorpayOrderId || '',
      paymentStatus: paymentId ? 'paid' : 'pending',
      statusHistory: [{ status: 'placed', note: 'Order placed successfully' }],
    });
    // Notify chef via socket
    io.to(`chef_${chefId}`).emit('new-order', order);
    await sendOrderConfirmationEmail(req.user.email, order).catch(() => {});
    res.status(201).json({ order });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get customer orders
router.get('/my', protect, async (req, res) => {
  try {
    const orders = await Order.find({ customerId: req.user._id })
      .populate('chefId', 'kitchenName').sort({ createdAt: -1 });
    res.json({ orders });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get single order
router.get('/:id', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('chefId', 'kitchenName state city');
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json({ order });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update order status (chef/admin/delivery)
router.patch('/:id/status', protect, checkRole('chef', 'admin', 'delivery'), async (req, res) => {
  try {
    const { status, note } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    order.status = status;
    order.statusHistory.push({ status, note: note || '' });
    await order.save();
    io.to(`order_${order._id}`).emit('status-update', { orderId: order._id, status, note });
    io.to(`customer_${order.customerId}`).emit('order-update', { orderId: order._id, status });
    res.json({ order });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Cancel order (customer before cutoff)
router.patch('/:id/cancel', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (!['placed', 'accepted'].includes(order.status)) return res.status(400).json({ message: 'Cannot cancel at this stage' });
    order.status = 'cancelled';
    order.cancellationReason = req.body.reason || '';
    order.cancelledBy = req.user.role;
    order.statusHistory.push({ status: 'cancelled', note: req.body.reason });
    await order.save();
    io.to(`chef_${order.chefId}`).emit('order-cancelled', { orderId: order._id });
    res.json({ order });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
