import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  uid: { type: String, required: true, unique: true },
  fullName: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String, required: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['operator', 'retailer', 'distributor', 'master_distributor', 'admin'], default: 'operator' },
  walletBalance: { type: Number, default: 0 },
  status: { type: String, enum: ['active', 'inactive', 'pending'], default: 'active' },
  createdBy: { type: String, default: 'ADMIN' }
}, { timestamps: true });

export default mongoose.models.User || mongoose.model('User', UserSchema);
