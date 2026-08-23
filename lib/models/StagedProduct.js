const mongoose = require('mongoose');

const stagedProductSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  details: [{ type: String }],
  price: { type: Number, required: true },
  originalPrice: { type: Number },
  category: { type: String, required: true },
  image: { type: String, required: true }, // Main image URL
  images: [{ type: String }], // Additional image URLs
  badge: { type: String },
  status: { type: String, enum: ['pending', 'ready', 'rejected'], default: 'ready' },
}, { timestamps: true });

stagedProductSchema.index({ createdAt: -1 });

module.exports = mongoose.models.StagedProduct || mongoose.model('StagedProduct', stagedProductSchema);
