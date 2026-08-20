const express = require('express');
const router = express.Router();
const Slide = require('../models/Slide');
const authMiddleware = require('../middleware/auth');

router.get('/', async (req, res) => {
  try {
    const activeOnly = req.query.active === 'true' || req.query.active === '1';
    const query = activeOnly ? { isActive: true } : {};
    const slides = await Slide.find(query).sort({ order: 1, createdAt: -1 });
    res.json(slides);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to load slides' });
  }
});

router.post('/', authMiddleware, async (req, res) => {
  try {
    const { mainHeading, subHeading, image, buttonText, buttonLink, isActive, order, isFullPhoto } = req.body;
    if (!image) {
      return res.status(400).json({ message: 'Image is required' });
    }

    const slide = await Slide.create({
      mainHeading: mainHeading || '',
      subHeading: subHeading || '',
      image,
      buttonText: buttonText || '',
      buttonLink: buttonLink || '',
      isActive: typeof isActive === 'boolean' ? isActive : true,
      order: Number(order) || 0,
      isFullPhoto: typeof isFullPhoto === 'boolean' ? isFullPhoto : false,
    });

    res.status(201).json(slide);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to create slide' });
  }
});

router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { mainHeading, subHeading, image, buttonText, buttonLink, isActive, order, isFullPhoto } = req.body;
    const update = {};

    if (typeof mainHeading === 'string') update.mainHeading = mainHeading;
    if (typeof subHeading === 'string') update.subHeading = subHeading;
    if (typeof image === 'string') update.image = image;
    if (typeof buttonText === 'string') update.buttonText = buttonText;
    if (typeof buttonLink === 'string') update.buttonLink = buttonLink;
    if (typeof isActive === 'boolean') update.isActive = isActive;
    if (typeof order === 'number') update.order = order;
    if (typeof isFullPhoto === 'boolean') update.isFullPhoto = isFullPhoto;

    const slide = await Slide.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!slide) return res.status(404).json({ message: 'Slide not found' });
    res.json(slide);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to update slide' });
  }
});

router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const slide = await Slide.findByIdAndDelete(req.params.id);
    if (!slide) return res.status(404).json({ message: 'Slide not found' });
    res.json({ message: 'Slide deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to delete slide' });
  }
});

module.exports = router;
