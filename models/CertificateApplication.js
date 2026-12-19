import mongoose from 'mongoose';

const CertificateApplicationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  fullName: { type: String, required: true },
  designation: { type: String },
  employeeId: { type: String },
  registrationCode: { type: String },
  department: { type: String },
  issueDate: { type: Date },
  expiryDate: { type: Date },
  photoUrl: { type: String },
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' }
}, { timestamps: true });

export default mongoose.models.CertificateApplication || mongoose.model('CertificateApplication', CertificateApplicationSchema);
