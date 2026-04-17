import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
  menuItemId: { type: mongoose.Schema.Types.ObjectId, ref: 'MenuItem' },
  title: String,
  price: Number,
  qty: Number,
  image: String,
});

const orderSchema = new mongoose.Schema({
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  chefId: { type: mongoose.Schema.Types.ObjectId, ref: 'ChefProfile', required: true },
  chefUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  items: [orderItemSchema],
  totalAmount: { type: Number, required: true },
  deliveryDate: { type: Date, required: true },
  deliverySlot: { type: String, default: '12:00 PM - 1:00 PM' },
  deliveryAddress: { type: String, default: '' },
  status: {
    type: String,
    enum: ['placed', 'accepted', 'preparing', 'ready', 'out-for-delivery', 'delivered', 'cancelled'],
    default: 'placed'
  },
  paymentStatus: { type: String, enum: ['pending', 'paid', 'refunded', 'failed'], default: 'pending' },
  paymentId: { type: String, default: '' },
  razorpayOrderId: { type: String, default: '' },
  specialInstructions: { type: String, default: '' },
  cancellationReason: { type: String, default: '' },
  cancelledBy: { type: String, enum: ['customer', 'chef', 'admin', ''], default: '' },
  isCancelledBeforeCutoff: { type: Boolean, default: false },
  statusHistory: [{
    status: String,
    updatedAt: { type: Date, default: Date.now },
    note: String,
  }],
}, { timestamps: true });

orderSchema.index({ customerId: 1, createdAt: -1 });
orderSchema.index({ chefId: 1, deliveryDate: 1 });
orderSchema.index({ status: 1 });

export default mongoose.model('Order', orderSchema);
