import mongoose from 'mongoose';

const RechargeSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  orderId: { type: String, required: true, unique: true },
  purpose: { type: String, enum: ['wallet', 'software', 'activation', 'service', 'registration', 'location'], required: true },
  amount: { type: Number, required: true },
  // Sent by the payer from the QR screen, for the admin to check against the bank account.
  utr: { type: String },
  screenshot: { mime: String, data: Buffer },
  paidAt: { type: Date },
  proofKey: { type: String },
  status: { type: String, enum: ['pending', 'success', 'rejected'], default: 'pending' }
}, { timestamps: true });

export default mongoose.models.Recharge || mongoose.model('Recharge', RechargeSchema);
