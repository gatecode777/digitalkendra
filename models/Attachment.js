import mongoose from 'mongoose';

// A file sent with a service request. One per form box, so a new upload replaces the old one.
const AttachmentSchema = new mongoose.Schema({
  request: { type: mongoose.Schema.Types.ObjectId, ref: 'ServiceRequest', required: true },
  key: { type: String, required: true },
  name: { type: String, required: true },
  type: { type: String, required: true },
  data: { type: Buffer, required: true }
}, { timestamps: true });

AttachmentSchema.index({ request: 1, key: 1 }, { unique: true });

export default mongoose.models.Attachment || mongoose.model('Attachment', AttachmentSchema);
