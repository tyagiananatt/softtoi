const express = require('express');
const router = express.Router();
const PreviousCreation = require('../models/PreviousCreation');
const authMiddleware = require('../middleware/auth');

// GET all previous creations (public, for the frontend to show)
router.get('/', async (req, res) => {
  try {
    const creations = await PreviousCreation.find().sort({ createdAt: -1 }).lean();
    res.json(creations);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST add a new previous creation (admin only)
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { productName, customerFeedback, image } = req.body;
    
    if (!productName || !customerFeedback || !image) {
      return res.status(400).json({ message: 'Please provide all required fields.' });
    }

    const newCreation = new PreviousCreation({
      productName,
      customerFeedback,
      image
    });

    const savedCreation = await newCreation.save();
    res.status(201).json(savedCreation);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE a previous creation (admin only)
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const deleted = await PreviousCreation.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Creation not found' });
    }
    res.json({ message: 'Creation deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
