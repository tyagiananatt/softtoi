const express = require('express');
const router = express.Router();
const CustomRequest = require('../models/CustomRequest');
const authMiddleware = require('../middleware/auth');

// Public route to submit a custom request
router.post('/', async (req, res) => {
  try {
    const { customerName, email, phone, productDetails, referenceImage, specialRequests } = req.body;
    
    if (!customerName || !email || !phone || !productDetails) {
      return res.status(400).json({ message: 'Please provide all required fields.' });
    }

    const newRequest = new CustomRequest({
      customerName, email, phone, productDetails, referenceImage, specialRequests
    });

    const savedRequest = await newRequest.save();
    res.status(201).json(savedRequest);
  } catch (error) {
    console.error('Error creating custom request:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
});

// Admin routes
router.get('/', authMiddleware, async (req, res) => {
  try {
    const requests = await CustomRequest.find().sort({ createdAt: -1 });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/:id/status', authMiddleware, async (req, res) => {
  try {
    const { status } = req.body;
    const request = await CustomRequest.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!request) return res.status(404).json({ message: 'Request not found' });
    res.json(request);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const request = await CustomRequest.findByIdAndDelete(req.params.id);
    if (!request) return res.status(404).json({ message: 'Request not found' });
    res.json({ message: 'Request deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
