import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 160 },
    subject: { type: String, trim: true, maxlength: 140, default: 'Project Inquiry' },
    message: { type: String, required: true, trim: true, maxlength: 2500 },
  },
  { timestamps: true }
);

export default mongoose.model('Message', messageSchema);
