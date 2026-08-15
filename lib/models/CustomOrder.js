const mongoose = require('mongoose');

const customOrderSchema = new mongoose.Schema({
  customerName: { type: String, required: true },
  phone: { type: String, required: true },
  email: { type: String },
  address: { type: String, required: true },
  wrapping: { 
    name: String, 
    price: Number, 
    image: String 
  },
  flowers: [{
    name: String,
    price: Number,
    image: String,
    x: Number,
    y: Number,
    rotation: Number
  }],
  totalPrice: { type: Number, required: true },
  status: { type: String, default: 'pending', enum: ['pending', 'processing', 'completed', 'cancelled'] },
}, { timestamps: true });

module.exports = mongoose.models.CustomOrder || mongoose.model('CustomOrder', customOrderSchema);
