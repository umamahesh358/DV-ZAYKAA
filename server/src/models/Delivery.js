import mongoose from 'mongoose';

const deliverySchema = new mongoose.Schema({
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
  partnerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  pickupAddress: { type: String, default: '' },
  dropAddress: { type: String, default: '' },
  pickupStatus: { type: String, enum: ['pending', 'picked-up'], default: 'pending' },
  dropStatus: { type: String, enum: ['pending', 'delivered'], default: 'pending' },
  estimatedTime: { type: String, default: '' },
  notes: { type: String, default: '' },
}, { timestamps: true });

export default mongoose.model('Delivery', deliverySchema);
