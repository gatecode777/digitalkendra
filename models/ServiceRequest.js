import mongoose from 'mongoose';

const ServiceRequestSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  addedBy: { type: String, required: true },
  orderId: { type: String, required: true, unique: true },
  service: { type: String, required: true },
  group: { type: String, required: true },
  values: { type: Object, required: true },
  price: { type: Number, default: 0 },
  paid: { type: Number, default: 0 }, // taken from the wallet and not refunded
  status: { type: String, enum: ['pending', 'success', 'rejected'], default: 'pending' }
}, { timestamps: true });

export default mongoose.models.ServiceRequest || mongoose.model('ServiceRequest', ServiceRequestSchema);
