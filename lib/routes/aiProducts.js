const express = require('express');
const router = express.Router();
const StagedProduct = require('../models/StagedProduct');
const Product = require('../models/Product');
const authMiddleware = require('../middleware/auth');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const axios = require('axios');

// POST generate new AI product
router.post('/generate', authMiddleware, async (req, res) => {
  try {
    const { imageUrls, price, apiKeyIndex } = req.body;
    if (!imageUrls || !imageUrls.length || !apiKeyIndex) {
      return res.status(400).json({ message: 'At least one Image URL and API Key Index are required' });
    }
    
    const mainImageUrl = imageUrls[0];
    const extraImages = imageUrls.slice(1);
    
    const actualPrice = price ? Number(price) : 0;

    const apiKey = process.env[`GEMINI_API_KEY_${apiKeyIndex}`];
    if (!apiKey || apiKey.startsWith('your_gemini')) {
      return res.status(400).json({ message: `API Key ${apiKeyIndex} not properly configured in .env` });
    }

    const genAI = new GoogleGenerativeAI(apiKey);

    // Fetch the main image as buffer for AI
    const response = await axios.get(mainImageUrl, { responseType: 'arraybuffer' });
    const buffer = Buffer.from(response.data, 'binary');
    const base64Image = buffer.toString('base64');
    const mimeType = response.headers['content-type'];

    const prompt = `Analyze this product image and generate JSON for an e-commerce store. 
    STRICT RULES:
    1. CATEGORY: You MUST choose exactly one of these 4 category slugs based on the image: "keychains", "flowers", "soft-toys", or "cute-vault" (fallback if it doesn't fit the first 3).
    2. NAME: Keep the name concise and to the point. DO NOT use words like "Handcrafted" or "Handmade". Example: "Pink Jellyfish Keychain".
    3. DESCRIPTION: Provide a detailed, SEO-friendly description. At the end of the description, include the product details in a formatted way (e.g., using bullet points or a short list format).
    
    Required JSON structure:
    {
      "name": "Concise product name",
      "description": "Detailed description ending with formatted product details",
      "details": ["feature 1", "feature 2"],
      "category": "category-slug (must be EXACTLY one of: keychains, flowers, soft-toys, cute-vault)",
      "badge": "A short badge text (e.g., 'New Arrival', 'Bestseller', or empty)",
      "originalPrice": [Number, generated realistic original price higher than the current price of ${actualPrice} to show a discount, or null]
    }
    Return ONLY valid JSON. No markdown formatting or backticks around the json, just the raw json string.`;

    const modelsToTry = ['gemini-flash-latest', 'gemini-2.5-flash', 'gemini-3.5-flash'];
    let result;
    let lastError;

    for (const modelName of modelsToTry) {
      try {
        const model = genAI.getGenerativeModel({ model: modelName });
        result = await model.generateContent([
          prompt,
          { inlineData: { data: base64Image, mimeType } }
        ]);
        console.log(`Successfully generated using model: ${modelName}`);
        break;
      } catch (err) {
        lastError = err;
        console.warn(`Model ${modelName} failed: ${err.message}. Trying next...`);
      }
    }

    if (!result) {
      throw new Error(`All models failed. Last error: ${lastError.message}`);
    }

    const text = result.response.text();
    let jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Failed to parse AI response as JSON');
    }
    
    const parsed = JSON.parse(jsonMatch[0]);

    const staged = new StagedProduct({
      name: parsed.name,
      description: parsed.description,
      details: parsed.details || [],
      price: price,
      originalPrice: parsed.originalPrice,
      category: parsed.category || 'other',
      badge: parsed.badge || '',
      image: mainImageUrl,
      images: extraImages,
      status: 'ready'
    });

    await staged.save();
    res.status(201).json(staged);
  } catch (err) {
    console.error('AI Generation Error:', err);
    res.status(500).json({ message: err.message });
  }
});

// GET all staged products
router.get('/staged', authMiddleware, async (req, res) => {
  try {
    const products = await StagedProduct.find().sort({ createdAt: -1 });
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT update staged product
router.put('/staged/:id', authMiddleware, async (req, res) => {
  try {
    const updated = await StagedProduct.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE staged product
router.delete('/staged/:id', authMiddleware, async (req, res) => {
  try {
    await StagedProduct.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST publish to real products
router.post('/staged/:id/publish', authMiddleware, async (req, res) => {
  try {
    const staged = await StagedProduct.findById(req.params.id);
    if (!staged) return res.status(404).json({ message: 'Staged product not found' });

    const slug = staged.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') + '-' + Date.now();
    
    const product = new Product({
      name: staged.name,
      slug,
      description: staged.description,
      details: staged.details,
      price: staged.price || 0,
      originalPrice: staged.originalPrice,
      category: staged.category,
      image: staged.image, 
      images: staged.images || [],
      badge: staged.badge,
      inStock: true,
      featured: false
    });

    await product.save();
    await StagedProduct.findByIdAndDelete(req.params.id);

    res.json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
