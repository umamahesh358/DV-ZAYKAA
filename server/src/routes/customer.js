import express from 'express';
import Review from '../models/Review.js';
import Order from '../models/Order.js';
import ChefProfile from '../models/ChefProfile.js';
import MenuItem from '../models/MenuItem.js';
import { protect, checkRole } from '../middleware/auth.js';

const router = express.Router();

// Submit review
router.post('/reviews', protect, checkRole('customer'), async (req, res) => {
  try {
    const { orderId, chefId, menuItemId, rating, comment, tags } = req.body;
    const existing = await Review.findOne({ orderId, customerId: req.user._id });
    if (existing) return res.status(400).json({ message: 'Review already submitted' });
    const review = await Review.create({ orderId, customerId: req.user._id, chefId, menuItemId, rating, comment, tags });
    // Update chef rating
    const allReviews = await Review.find({ chefId });
    const avg = allReviews.reduce((s, r) => s + r.rating, 0) / allReviews.length;
    await ChefProfile.findByIdAndUpdate(chefId, { rating: Math.round(avg * 10) / 10, totalReviews: allReviews.length });
    if (menuItemId) {
      const itemReviews = await Review.find({ menuItemId });
      const itemAvg = itemReviews.reduce((s, r) => s + r.rating, 0) / itemReviews.length;
      await MenuItem.findByIdAndUpdate(menuItemId, { rating: Math.round(itemAvg * 10) / 10, totalReviews: itemReviews.length });
    }
    res.status(201).json({ review });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get reviews for a chef
router.get('/reviews/chef/:chefId', async (req, res) => {
  try {
    const reviews = await Review.find({ chefId: req.params.chefId, isPublic: true }).populate('customerId', 'name').sort({ createdAt: -1 }).limit(20);
    res.json({ reviews });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
