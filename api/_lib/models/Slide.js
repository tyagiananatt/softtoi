const mongoose = require('mongoose');

const slideSchema = new mongoose.Schema({
  mainHeading: { type: String, default: '' },
  subHeading: { type: String, default: '' },
  image: { type: String, required: true },
  buttonText: { type: String, default: '' },
  buttonLink: { type: String, default: '' },
  isActive: { type: Boolean, default: true },
  order: { type: Number, default: 0 },
  isFullPhoto: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('Slide', slideSchema);
