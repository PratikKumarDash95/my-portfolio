import mongoose from 'mongoose';

const supportSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, default: 'Anonymous Supporter', maxlength: 100 },
    email: { type: String, trim: true, lowercase: true, default: '', maxlength: 160 },
    note: { type: String, trim: true, default: '', maxlength: 500 },
    coffees: { type: Number, default: 1, min: 1 },
    amount: { type: Number, required: true, min: 10 }, // INR
    currency: { type: String, default: 'INR' },
    razorpayOrderId: { type: String, required: true, unique: true },
    razorpayPaymentId: { type: String, default: '' },
    status: {
      type: String,
      enum: ['created', 'paid', 'failed'],
      default: 'created',
    },
  },
  { timestamps: true }
);

export default mongoose.model('Support', supportSchema);
