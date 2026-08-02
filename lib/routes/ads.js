const express = require('express');
const router = express.Router();
const Ad = require('../models/Ad');
const authMiddleware = require('../middleware/auth');

router.get('/', async (req, res) => {
  try {
    const activeOnly = req.query.active === 'true' || req.query.active === '1';
    const query = activeOnly ? { isActive: true } : {};
    const ads = await Ad.find(query).sort({ order: 1, createdAt: -1 });
    res.json(ads);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to load ads' });
  }
});

router.post('/', authMiddleware, async (req, res) => {
  try {
    const { title, image, link, isActive, order } = req.body;
    if (!image) {
      return res.status(400).json({ message: 'Image is required' });
    }

    const ad = await Ad.create({
      title: title || '',
      image,
      link: link || '',
      isActive: typeof isActive === 'boolean' ? isActive : true,
      order: Number(order) || 0,
    });

    res.status(201).json(ad);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to create ad' });
  }
});

router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { title, image, link, isActive, order } = req.body;
    const update = {};

    if (typeof title === 'string') update.title = title;
    if (typeof image === 'string') update.image = image;
    if (typeof link === 'string') update.link = link;
    if (typeof isActive === 'boolean') update.isActive = isActive;
    if (typeof order === 'number') update.order = order;

    const ad = await Ad.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!ad) return res.status(404).json({ message: 'Ad not found' });
    res.json(ad);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to update ad' });
  }
});

router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const ad = await Ad.findByIdAndDelete(req.params.id);
    if (!ad) return res.status(404).json({ message: 'Ad not found' });
    res.json({ message: 'Ad deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to delete ad' });
  }
});

module.exports = router;
