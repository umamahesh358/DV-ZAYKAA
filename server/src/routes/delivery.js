import express from 'express';
import Order from '../models/Order.js';
import Delivery from '../models/Delivery.js';
import { protect, checkRole } from '../middleware/auth.js';
import { io } from '../index.js';

const router = express.Router();
router.use(protect, checkRole('delivery'));

router.get('/assigned', async (req, res) => {
  try {
    const deliveries = await Delivery.find({ partnerId: req.user._id }).populate({ path: 'orderId', populate: [{ path: 'customerId', select: 'name phone address' }, { path: 'chefId', select: 'kitchenName address' }] });
    res.json({ deliveries });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.patch('/:id/status', async (req, res) => {
  try {
    const { pickupStatus, dropStatus } = req.body;
    const delivery = await Delivery.findByIdAndUpdate(req.params.id, { pickupStatus, dropStatus }, { new: true });
    if (dropStatus === 'delivered') {
      await Order.findByIdAndUpdate(delivery.orderId, { status: 'delivered' });
      io.to(`order_${delivery.orderId}`).emit('status-update', { status: 'delivered' });
    }
    res.json({ delivery });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
