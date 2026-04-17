import express from 'express';
import ChefProfile from '../models/ChefProfile.js';
import Order from '../models/Order.js';
import MenuItem from '../models/MenuItem.js';
import Review from '../models/Review.js';
import { protect, checkRole } from '../middleware/auth.js';

const router = express.Router();

// Create/update chef profile
router.post('/profile', protect, checkRole('chef'), async (req, res) => {
  try {
    const existing = await ChefProfile.findOne({ userId: req.user._id });
    if (existing) {
      const updated = await ChefProfile.findByIdAndUpdate(existing._id, req.body, { new: true });
      return res.json({ chef: updated });
    }
    const chef = await ChefProfile.create({ ...req.body, userId: req.user._id });
    res.status(201).json({ chef });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get my chef profile
router.get('/profile/me', protect, checkRole('chef'), async (req, res) => {
  try {
    const chef = await ChefProfile.findOne({ userId: req.user._id }).populate('userId', 'name email phone');
    if (!chef) return res.status(404).json({ message: 'Profile not found. Please create one.' });
    res.json({ chef });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get public chef profile
router.get('/:id', async (req, res) => {
  try {
    const chef = await ChefProfile.findById(req.params.id).populate('userId', 'name profileImage');
    if (!chef) return res.status(404).json({ message: 'Chef not found' });
    const items = await MenuItem.find({ chefId: chef._id, isPublished: true });
    res.json({ chef, items });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get chef orders
router.get('/orders/incoming', protect, checkRole('chef'), async (req, res) => {
  try {
    const chef = await ChefProfile.findOne({ userId: req.user._id });
    if (!chef) return res.status(404).json({ message: 'Chef profile not found' });
    const { date, status } = req.query;
    const filter = { chefId: chef._id };
    if (date) { const d = new Date(date); filter.deliveryDate = { $gte: d, $lt: new Date(d.getTime() + 86400000) }; }
    if (status) filter.status = status;
    const orders = await Order.find(filter).populate('customerId', 'name phone').sort({ createdAt: -1 });
    res.json({ orders });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Chef earnings
router.get('/earnings/summary', protect, checkRole('chef'), async (req, res) => {
  try {
    const chef = await ChefProfile.findOne({ userId: req.user._id });
    if (!chef) return res.status(404).json({ message: 'Not found' });
    const orders = await Order.find({ chefId: chef._id, status: 'delivered', paymentStatus: 'paid' });
    const totalEarnings = orders.reduce((s, o) => s + o.totalAmount * 0.85, 0); // 85% after platform fee
    const thisMonth = orders.filter(o => new Date(o.createdAt).getMonth() === new Date().getMonth());
    const monthlyEarnings = thisMonth.reduce((s, o) => s + o.totalAmount * 0.85, 0);
    res.json({ totalEarnings: Math.round(totalEarnings), monthlyEarnings: Math.round(monthlyEarnings), totalOrders: orders.length, thisMonthOrders: thisMonth.length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Chef reviews
router.get('/reviews/my', protect, checkRole('chef'), async (req, res) => {
  try {
    const chef = await ChefProfile.findOne({ userId: req.user._id });
    const reviews = await Review.find({ chefId: chef._id }).populate('customerId', 'name').sort({ createdAt: -1 });
    res.json({ reviews });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all approved chefs (public)
router.get('/', async (req, res) => {
  try {
    const { state } = req.query;
    const filter = { approvalStatus: 'approved' };
    if (state) filter.state = state;
    const chefs = await ChefProfile.find(filter).populate('userId', 'name profileImage').sort({ rating: -1 });
    res.json({ chefs });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
