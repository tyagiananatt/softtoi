const express = require('express');
const router = express.Router();
const CustomOrder = require('../models/CustomOrder');
const authMiddleware = require('../middleware/auth');

// GET all custom orders (admin)
router.get('/', authMiddleware, async (req, res) => {
  try {
    const orders = await CustomOrder.find().sort({ createdAt: -1 }).lean();
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST submit custom order (public)
router.post('/', async (req, res) => {
  try {
    const order = new CustomOrder(req.body);
    const saved = await order.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT update status (admin)
router.put('/:id/status', authMiddleware, async (req, res) => {
  try {
    const { status } = req.body;
    const updated = await CustomOrder.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!updated) return res.status(404).json({ message: 'Order not found' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE order (admin)
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const deleted = await CustomOrder.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Order not found' });
    res.json({ message: 'Order deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
