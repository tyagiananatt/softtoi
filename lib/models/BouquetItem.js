const mongoose = require('mongoose');

const bouquetItemSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  type: { type: String, required: true, enum: ['wrapping', 'flower'] },
  price: { type: Number, required: true },
  image: { type: String, required: true },
  inStock: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.models.BouquetItem || mongoose.model('BouquetItem', bouquetItemSchema);
