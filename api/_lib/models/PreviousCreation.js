const mongoose = require('mongoose');

const previousCreationSchema = new mongoose.Schema({
  productName: {
    type: String,
    required: true
  },
  image: {
    type: String,
    required: true
  },
  customerFeedback: {
    type: String,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('PreviousCreation', previousCreationSchema);
