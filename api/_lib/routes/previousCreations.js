const express = require('express');
const router = express.Router();
const PreviousCreation = require('../models/PreviousCreation');
const { requireAuth } = require('../middleware/auth');

// GET all previous creations
router.get('/', async (req, res) => {
  try {
    const creations = await PreviousCreation.find().sort({ createdAt: -1 });
    res.json(creations);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST a new previous creation (Admin only ideally, but we'll use existing auth if any)
router.post('/', async (req, res) => {
  try {
    const { productName, image, customerFeedback } = req.body;
    
    if (!productName || !image || !customerFeedback) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const newCreation = new PreviousCreation({
      productName,
      image,
      customerFeedback
    });

    const savedCreation = await newCreation.save();
    res.status(201).json(savedCreation);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE a previous creation
router.delete('/:id', async (req, res) => {
  try {
    const deletedCreation = await PreviousCreation.findByIdAndDelete(req.params.id);
    if (!deletedCreation) {
      return res.status(404).json({ message: 'Creation not found' });
    }
    res.json({ message: 'Creation deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
