import express from 'express';
import Order from '../models/Order.js';
import User from '../models/User.js';
import ChefProfile from '../models/ChefProfile.js';
import MenuItem from '../models/MenuItem.js';
import Review from '../models/Review.js';
import { protect, checkRole } from '../middleware/auth.js';

const router = express.Router();
router.use(protect, checkRole('admin'));

// Dashboard overview
router.get('/dashboard', async (req, res) => {
  try {
    const [totalOrders, totalUsers, totalChefs, pendingChefs] = await Promise.all([
      Order.countDocuments(),
      User.countDocuments({ role: 'customer' }),
      ChefProfile.countDocuments({ approvalStatus: 'approved' }),
      ChefProfile.countDocuments({ approvalStatus: 'pending' }),
    ]);
    const revenue = await Order.aggregate([
      { $match: { paymentStatus: 'paid' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } }
    ]);
    const ordersByStatus = await Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]);
    const recentOrders = await Order.find().sort({ createdAt: -1 }).limit(10).populate('customerId', 'name').populate('chefId', 'kitchenName');
    res.json({ totalOrders, totalUsers, totalChefs, pendingChefs, totalRevenue: revenue[0]?.total || 0, ordersByStatus, recentOrders });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Pending chef approvals
router.get('/chefs/pending', async (req, res) => {
  try {
    const chefs = await ChefProfile.find({ approvalStatus: 'pending' }).populate('userId', 'name email phone').sort({ createdAt: -1 });
    res.json({ chefs });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// All chefs
router.get('/chefs', async (req, res) => {
  try {
    const chefs = await ChefProfile.find().populate('userId', 'name email phone').sort({ createdAt: -1 });
    res.json({ chefs });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Approve/reject chef
router.patch('/chefs/:id/status', async (req, res) => {
  try {
    const { approvalStatus, approvalNote } = req.body;
    const chef = await ChefProfile.findByIdAndUpdate(req.params.id, { approvalStatus, approvalNote }, { new: true }).populate('userId', 'name email');
    if (!chef) return res.status(404).json({ message: 'Chef not found' });
    if (approvalStatus === 'approved') {
      await MenuItem.updateMany({ chefId: chef._id }, { isPublished: true });
    }
    res.json({ chef });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// All orders
router.get('/orders', async (req, res) => {
  try {
    const { status, date } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (date) { const d = new Date(date); filter.deliveryDate = { $gte: d, $lt: new Date(d.getTime() + 86400000) }; }
    const orders = await Order.find(filter).populate('customerId', 'name email phone').populate('chefId', 'kitchenName').sort({ createdAt: -1 });
    res.json({ orders });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Analytics
router.get('/analytics', async (req, res) => {
  try {
    const { period = '30' } = req.query;
    const since = new Date(Date.now() - parseInt(period) * 24 * 60 * 60 * 1000);
    const [ordersByday, typeBreakdown, topItems, topChefs] = await Promise.all([
      Order.aggregate([
        { $match: { createdAt: { $gte: since } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 }, revenue: { $sum: '$totalAmount' } } },
        { $sort: { _id: 1 } }
      ]),
      Order.aggregate([
        { $unwind: '$items' },
        { $lookup: { from: 'menuitems', localField: 'items.menuItemId', foreignField: '_id', as: 'mi' } },
        { $unwind: '$mi' },
        { $group: { _id: '$mi.type', count: { $sum: '$items.qty' }, revenue: { $sum: { $multiply: ['$items.price', '$items.qty'] } } } }
      ]),
      Order.aggregate([
        { $unwind: '$items' },
        { $group: { _id: '$items.menuItemId', title: { $first: '$items.title' }, totalQty: { $sum: '$items.qty' }, revenue: { $sum: { $multiply: ['$items.price', '$items.qty'] } } } },
        { $sort: { totalQty: -1 } }, { $limit: 10 }
      ]),
      Order.aggregate([
        { $match: { paymentStatus: 'paid' } },
        { $group: { _id: '$chefId', totalRevenue: { $sum: '$totalAmount' }, totalOrders: { $sum: 1 } } },
        { $sort: { totalRevenue: -1 } }, { $limit: 5 },
        { $lookup: { from: 'chefprofiles', localField: '_id', foreignField: '_id', as: 'chef' } },
        { $unwind: '$chef' }
      ])
    ]);
    const totalRevenue = await Order.aggregate([{ $match: { paymentStatus: 'paid', createdAt: { $gte: since } } }, { $group: { _id: null, total: { $sum: '$totalAmount' } } }]);
    const cancelRate = await Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]);
    res.json({ ordersByDay: ordersByday, typeBreakdown, topItems, topChefs, totalRevenue: totalRevenue[0]?.total || 0, cancelRate });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Refund order
router.patch('/orders/:id/refund', async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(req.params.id, { paymentStatus: 'refunded', status: 'cancelled', cancellationReason: req.body.reason || 'Admin refund' }, { new: true });
    res.json({ order });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
