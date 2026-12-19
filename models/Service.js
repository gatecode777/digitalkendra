import mongoose from 'mongoose';

const ServiceSchema = new mongoose.Schema({
  categoryTitle: { type: String, required: true },
  itemName: { type: String, required: true },
  price: { type: Number, required: true },
  turnaroundTime: { type: String }
}, { timestamps: true });

export default mongoose.models.Service || mongoose.model('Service', ServiceSchema);
