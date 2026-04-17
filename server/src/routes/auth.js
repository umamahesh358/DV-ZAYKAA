import express from 'express';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import User from '../models/User.js';
import { sendOtpEmail } from '../utils/mailer.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();
const generateToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

// Register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role, phone } = req.body;
    if (await User.findOne({ email })) return res.status(400).json({ message: 'Email already registered' });
    const user = await User.create({ name, email, password, role: role || 'customer', phone });
    const token = generateToken(user._id);
    res.status(201).json({ token, user: { _id: user._id, name: user.name, email: user.email, role: user.role, region: user.region } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Login with password
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) return res.status(401).json({ message: 'Invalid email or password' });
    const token = generateToken(user._id);
    res.json({ token, user: { _id: user._id, name: user.name, email: user.email, role: user.role, region: user.region } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Send OTP
router.post('/send-otp', async (req, res) => {
  try {
    const { email } = req.body;
    let user = await User.findOne({ email });
    const otp = crypto.randomInt(100000, 999999).toString();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);
    if (user) {
      user.otp = otp; user.otpExpiry = otpExpiry;
      await user.save();
    } else {
      user = await User.create({ name: email.split('@')[0], email, otp, otpExpiry });
    }
    await sendOtpEmail(email, otp, user.name);
    res.json({ message: 'OTP sent to ' + email });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Verify OTP
router.post('/verify-otp', async (req, res) => {
  try {
    const { email, otp } = req.body;
    const user = await User.findOne({ email }).select('+otp +otpExpiry');
    if (!user || user.otp !== otp || user.otpExpiry < new Date())
      return res.status(400).json({ message: 'Invalid or expired OTP' });
    user.otp = undefined; user.otpExpiry = undefined;
    await user.save();
    const token = generateToken(user._id);
    res.json({ token, user: { _id: user._id, name: user.name, email: user.email, role: user.role, region: user.region } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update region (after onboarding)
router.patch('/update-region', protect, async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.user._id, { region: req.body.region }, { new: true });
    res.json({ region: user.region });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update profile
router.patch('/profile', protect, async (req, res) => {
  try {
    const { name, phone, address, city } = req.body;
    const user = await User.findByIdAndUpdate(req.user._id, { name, phone, address, city }, { new: true });
    res.json({ user: { _id: user._id, name: user.name, email: user.email, role: user.role, region: user.region, phone: user.phone } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get me
router.get('/me', protect, async (req, res) => {
  res.json({ user: req.user });
});

export default router;
