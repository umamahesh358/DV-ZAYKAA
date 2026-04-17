import mongoose from 'mongoose';

const menuItemSchema = new mongoose.Schema({
  chefId: { type: mongoose.Schema.Types.ObjectId, ref: 'ChefProfile', required: true },
  chefUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  category: { type: String, enum: ['veg', 'non-veg', 'vegan', 'egg'], default: 'veg' },
  type: { type: String, enum: ['meal', 'snack', 'special'], required: true },
  region: { type: String, required: true },
  state: { type: String, required: true },
  price: { type: Number, required: true, min: 0 },
  originalPrice: { type: Number, default: 0 },
  image: { type: String, default: '' },
  ingredients: [String],
  allergens: [String],
  availabilityCount: { type: Number, default: 50 },
  soldCount: { type: Number, default: 0 },
  cutoffHour: { type: Number, default: 10, min: 0, max: 23 },
  availableDays: { type: [String], default: ['Mon','Tue','Wed','Thu','Fri'] },
  isAvailable: { type: Boolean, default: true },
  isPublished: { type: Boolean, default: false },
  rating: { type: Number, default: 0 },
  totalReviews: { type: Number, default: 0 },
  tags: [String],
  preparationTime: { type: Number, default: 30 },
  specialBadge: { type: String, enum: ['bestseller', 'new', 'weekly-special', 'limited', ''], default: '' },
}, { timestamps: true });

menuItemSchema.index({ state: 1, type: 1, isPublished: 1 });
menuItemSchema.index({ chefId: 1, isPublished: 1 });

export default mongoose.model('MenuItem', menuItemSchema);
