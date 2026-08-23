const express = require('express');
const router = express.Router();
const Category = require('../models/Category');
const Product = require('../models/Product');

router.get('/', async (req, res) => {
  try {
    const categories = await Category.find();
    const cats = await Promise.all(categories.map(async (cat) => {
      const count = await Product.countDocuments({ category: cat.slug });
      const latestProduct = await Product.findOne({ category: cat.slug }).sort({ createdAt: -1 });
      const recentImage = latestProduct ? (latestProduct.image || latestProduct.images?.[0]) : null;
      return { ...cat.toObject(), productCount: count, recentImage: recentImage || cat.image };
    }));
    res.json(cats);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
