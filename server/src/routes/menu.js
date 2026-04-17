import express from 'express';
import MenuItem from '../models/MenuItem.js';
import ChefProfile from '../models/ChefProfile.js';
import { protect, checkRole } from '../middleware/auth.js';

const router = express.Router();

// Get all published menu items (filtered by region/type)
router.get('/', async (req, res) => {
  try {
    const { state, type, category, chefId, search, sort } = req.query;
    const filter = { isPublished: true, isAvailable: true };
    if (state) filter.state = state;
    if (type) filter.type = type;
    if (category) filter.category = category;
    if (chefId) filter.chefId = chefId;
    if (search) filter.title = { $regex: search, $options: 'i' };
    let query = MenuItem.find(filter).populate('chefId', 'kitchenName rating state approvalStatus');
    if (sort === 'price') query = query.sort({ price: 1 });
    else if (sort === 'rating') query = query.sort({ rating: -1 });
    else query = query.sort({ createdAt: -1 });
    const items = await query.limit(100);
    res.json({ items });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get weekly specials
router.get('/specials', async (req, res) => {
  try {
    const { state } = req.query;
    const filter = { isPublished: true, isAvailable: true, type: 'special' };
    if (state) filter.state = state;
    const items = await MenuItem.find(filter).populate('chefId', 'kitchenName rating state').limit(20);
    res.json({ items });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get single item
router.get('/:id', async (req, res) => {
  try {
    const item = await MenuItem.findById(req.params.id).populate('chefId');
    if (!item) return res.status(404).json({ message: 'Item not found' });
    res.json({ item });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Chef: create menu item
router.post('/', protect, checkRole('chef'), async (req, res) => {
  try {
    const chef = await ChefProfile.findOne({ userId: req.user._id });
    if (!chef || chef.approvalStatus !== 'approved') return res.status(403).json({ message: 'Chef not approved yet' });
    const item = await MenuItem.create({ ...req.body, chefId: chef._id, chefUserId: req.user._id, state: chef.state });
    res.status(201).json({ item });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Chef: update item
router.put('/:id', protect, checkRole('chef'), async (req, res) => {
  try {
    const item = await MenuItem.findOneAndUpdate(
      { _id: req.params.id, chefUserId: req.user._id },
      req.body, { new: true }
    );
    if (!item) return res.status(404).json({ message: 'Item not found' });
    res.json({ item });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Chef: delete item
router.delete('/:id', protect, checkRole('chef', 'admin'), async (req, res) => {
  try {
    await MenuItem.findOneAndDelete({ _id: req.params.id, chefUserId: req.user._id });
    res.json({ message: 'Item deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Chef: toggle publish
router.patch('/:id/publish', protect, checkRole('chef'), async (req, res) => {
  try {
    const item = await MenuItem.findOne({ _id: req.params.id, chefUserId: req.user._id });
    if (!item) return res.status(404).json({ message: 'Not found' });
    item.isPublished = !item.isPublished;
    await item.save();
    res.json({ item });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
