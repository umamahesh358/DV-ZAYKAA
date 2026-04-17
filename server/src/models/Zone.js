import mongoose from 'mongoose';

const zoneSchema = new mongoose.Schema({
  name: { type: String, required: true },
  state: { type: String, required: true },
  city: { type: String, required: true },
  localities: [String],
  isActive: { type: Boolean, default: true },
  deliveryFee: { type: Number, default: 0 },
  minOrderAmount: { type: Number, default: 0 },
}, { timestamps: true });

export default mongoose.model('Zone', zoneSchema);
