import mongoose from 'mongoose';

const RechargeSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  orderId: { type: String, required: true, unique: true },
  purpose: { type: String, enum: ['wallet', 'software', 'activation', 'service'], required: true },
  amount: { type: Number, required: true },
  status: { type: String, enum: ['pending', 'success', 'rejected'], default: 'pending' }
}, { timestamps: true });

export default mongoose.models.Recharge || mongoose.model('Recharge', RechargeSchema);
