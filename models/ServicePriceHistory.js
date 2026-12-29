import mongoose from 'mongoose';

// Immutable audit log for every service price modification.
// Never exposed for update or deletion through normal admin routes.
const ServicePriceHistorySchema = new mongoose.Schema({
  logId: { type: String, required: true, unique: true },
  serviceId: { type: Number, required: true, index: true },
  serviceCategory: { type: String, required: true, index: true },
  serviceName: { type: String, required: true, index: true },
  oldPrice: { type: Number, required: true },
  newPrice: { type: Number, required: true },
  priceDiff: { type: Number, required: true },
  changedByAdminId: { type: String, required: true, index: true },
  changedByAdminName: { type: String, required: true },
  source: { type: String, default: 'price_management' },
  changedAt: { type: Date, default: Date.now, index: true }
}, {
  timestamps: false,
  versionKey: false
});

export default mongoose.models.ServicePriceHistory ||
  mongoose.model('ServicePriceHistory', ServicePriceHistorySchema);
