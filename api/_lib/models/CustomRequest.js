const mongoose = require('mongoose');

const customRequestSchema = new mongoose.Schema({
  customerName: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  productDetails: { type: String, required: true },
  referenceImage: { type: String }, // Cloudinary URL
  specialRequests: { type: String },
  status: { type: String, default: 'pending', enum: ['pending', 'reviewed', 'completed'] },
}, { timestamps: true });

module.exports = mongoose.models.CustomRequest || mongoose.model('CustomRequest', customRequestSchema);
