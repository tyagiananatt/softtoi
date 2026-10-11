const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const optionalAuth = require('../middleware/optionalAuth');
const authMiddleware = require('../middleware/auth');
const { sendOrderConfirmation } = require('../utils/email');
const Razorpay = require('razorpay');
const crypto = require('crypto');

const generateOrderId = () => `ST-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;

// GET orders (admin: all; user: by email query)
router.get('/', optionalAuth, async (req, res) => {
  try {
    const { email, status, search } = req.query;
    let query = {};
    const isAdminRequest = req.headers['x-softtoi-admin'] === 'true' && !!req.admin;

    if (isAdminRequest) {
      query = {};
    } else if (req.user) {
      query.$or = [
        { user: req.user.id },
        { 'shipping.email': req.user.email },
      ];
    } else if (email) {
      query['shipping.email'] = email;
    } else {
      return res.status(400).json({ message: 'Email is required to view guest orders' });
    }

    if (status && status !== 'all') query.status = status;
    if (search) {
      const searchQuery = [
        { orderId: { $regex: search, $options: 'i' } },
        { 'shipping.firstName': { $regex: search, $options: 'i' } },
        { 'shipping.lastName': { $regex: search, $options: 'i' } },
        { 'shipping.email': { $regex: search, $options: 'i' } },
      ];
      query = Object.keys(query).length ? { $and: [query, { $or: searchQuery }] } : { $or: searchQuery };
    }
    const orders = await Order.find(query)
      .sort({ createdAt: -1 })
      .populate('items.product', 'name price')  // exclude image field
      .maxTimeMS(15000)
      .lean();
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET single order
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('items.product');
    if (!order) return res.status(404).json({ message: 'Order not found' });
    const isAdminRequest = req.headers['x-softtoi-admin'] === 'true' && !!req.admin;
    const belongsToUser = req.user && (
      String(order.user || '') === req.user.id || order.shipping?.email === req.user.email
    );
    if (!isAdminRequest && !belongsToUser) {
      return res.status(403).json({ message: 'You are not allowed to view this order' });
    }
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST create order
router.post('/', optionalAuth, async (req, res) => {
  try {
    const { items, shipping, subtotal, shippingCost, total, paymentMethod, isLPU } = req.body;
    const orderIsLPU = isLPU !== undefined ? Boolean(isLPU) : Boolean(shipping?.isLPU);

    if ((paymentMethod === 'COD' || !paymentMethod) && !orderIsLPU) {
      return res.status(400).json({ message: 'Cash on Delivery (COD) is only available for orders inside LPU campus. Please select Online Payment.' });
    }

    const order = new Order({
      orderId: generateOrderId(),
      items,
      user: req.user?.id || null,
      shipping: {
        ...shipping,
        isLPU: orderIsLPU,
        email: shipping?.email || req.user?.email || '',
      },
      isLPU: orderIsLPU,
      subtotal,
      shippingCost,
      total,
      paymentMethod: paymentMethod || 'COD',
    });
    const saved = await order.save();
    // Email handled by EmailJS on frontend — nodemailer disabled
    // sendOrderConfirmation(saved).catch(err => console.error('Order email failed:', err.message));
    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT update order status (admin)
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const updated = await Order.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
    if (!updated) return res.status(404).json({ message: 'Order not found' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE order (admin)
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const deleted = await Order.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Order not found' });
    res.json({ message: 'Order deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST create razorpay order
router.post('/razorpay/create-order', optionalAuth, async (req, res) => {
  try {
    const { total } = req.body;
    
    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
      return res.status(500).json({ message: 'Razorpay keys are not configured.' });
    }

    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });

    const options = {
      amount: Math.round(total * 100), // amount in smallest currency unit (paise)
      currency: 'INR',
      receipt: `receipt_${Date.now()}`,
    };

    const order = await razorpay.orders.create(options);
    if (!order) return res.status(500).json({ message: 'Error creating Razorpay order' });

    res.json({
      orderId: order.id,
      keyId: process.env.RAZORPAY_KEY_ID,
      amount: order.amount,
      currency: order.currency
    });
  } catch (err) {
    console.error('Razorpay Create Order Error:', err);
    res.status(500).json({ message: 'Failed to create payment order' });
  }
});

// POST verify razorpay payment
router.post('/razorpay/verify-payment', optionalAuth, async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      items,
      shipping,
      subtotal,
      shippingCost,
      total,
      paymentMethod
    } = req.body;

    const sign = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSign = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(sign.toString())
      .digest("hex");

    if (razorpay_signature === expectedSign) {
      const orderIsLPU = req.body.isLPU !== undefined ? Boolean(req.body.isLPU) : Boolean(shipping?.isLPU);
      // Payment is successful, create the order in DB
      const order = new Order({
        orderId: generateOrderId(),
        items,
        user: req.user?.id || null,
        shipping: {
          ...shipping,
          isLPU: orderIsLPU,
          email: shipping?.email || req.user?.email || '',
        },
        isLPU: orderIsLPU,
        subtotal,
        shippingCost,
        total,
        paymentMethod: paymentMethod || 'Razorpay',
        razorpayOrderId: razorpay_order_id,
        razorpayPaymentId: razorpay_payment_id,
        status: 'confirmed'
      });
      const saved = await order.save();
      
      return res.status(200).json({ message: "Payment verified successfully", order: saved });
    } else {
      return res.status(400).json({ message: "Invalid signature sent!" });
    }
  } catch (error) {
    console.error('Razorpay Verify Error:', error);
    res.status(500).json({ message: "Internal Server Error!" });
  }
});

module.exports = router;
