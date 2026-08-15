const express = require('express');
const router = express.Router();
const BouquetItem = require('../models/BouquetItem');
const authMiddleware = require('../middleware/auth');

// GET all items (public)
router.get('/', async (req, res) => {
  try {
    const { type } = req.query;
    let query = {};
    if (type) query.type = type;
    
    const items = await BouquetItem.find(query).sort({ createdAt: -1 }).lean();
    
    // Add imageUrl for frontend
    const base = `${req.protocol}://${req.get('host')}`;
    items.forEach(p => {
      p.imageUrl = `${base}/api/bouquet-items/${p._id}/image`;
    });
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET item image
router.get('/:id/image', async (req, res) => {
  try {
    const item = await BouquetItem.findById(req.params.id).select('image').lean();
    if (!item || !item.image) return res.status(404).send('Not found');
    const match = item.image.match(/^data:(.+);base64,(.+)$/);
    if (!match) return res.redirect(item.image);
    const contentType = match[1];
    const buffer = Buffer.from(match[2], 'base64');
    res.set('Content-Type', contentType);
    res.set('Cache-Control', 'public, max-age=31536000, immutable');
    res.send(buffer);
  } catch (err) {
    res.status(500).send('Error');
  }
});

// POST create item (admin)
router.post('/', authMiddleware, async (req, res) => {
  try {
    const item = new BouquetItem(req.body);
    const saved = await item.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT update item (admin)
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const updated = await BouquetItem.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!updated) return res.status(404).json({ message: 'Item not found' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE item (admin)
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const deleted = await BouquetItem.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Item not found' });
    res.json({ message: 'Item deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
