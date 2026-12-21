import mongoose from 'mongoose';

const PanApplicationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  orderId: { type: String, required: true, unique: true },
  mobile: { type: String, required: true },
  mode: { type: String, required: true },
  type: { type: String, required: true },
  amount: { type: Number, required: true },
  paid: { type: Number, default: 0 }, // taken from the wallet and not refunded
  status: { type: String, enum: ['pending', 'success', 'rejected'], default: 'pending' }
}, { timestamps: true });

export default mongoose.models.PanApplication || mongoose.model('PanApplication', PanApplicationSchema);
