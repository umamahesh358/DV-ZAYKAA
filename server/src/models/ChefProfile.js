import mongoose from 'mongoose';

const chefProfileSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  kitchenName: { type: String, required: true, trim: true },
  bio: { type: String, default: '' },
  state: { type: String, required: true },
  city: { type: String, default: '' },
  address: { type: String, default: '' },
  fssaiNumber: { type: String, default: '' },
  fssaiDocUrl: { type: String, default: '' },
  idProofUrl: { type: String, default: '' },
  kitchenImageUrl: { type: String, default: '' },
  hygieneChecklistDone: { type: Boolean, default: false },
  approvalStatus: { type: String, enum: ['pending', 'approved', 'rejected', 'paused'], default: 'pending' },
  approvalNote: { type: String, default: '' },
  rating: { type: Number, default: 0 },
  totalReviews: { type: Number, default: 0 },
  totalEarnings: { type: Number, default: 0 },
  completedOrders: { type: Number, default: 0 },
  acceptanceRate: { type: Number, default: 100 },
  isAvailable: { type: Boolean, default: true },
  specialties: [String],
  cuisineTypes: [String],
}, { timestamps: true });

export default mongoose.model('ChefProfile', chefProfileSchema);
