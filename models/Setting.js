import mongoose from 'mongoose';

const SettingSchema = new mongoose.Schema({
  section: { type: String, required: true, unique: true },
  values: { type: mongoose.Schema.Types.Mixed, default: {} }
}, { timestamps: true, minimize: false });

export default mongoose.models.Setting || mongoose.model('Setting', SettingSchema);
