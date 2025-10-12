const express = require('express');
const Rating = require('../models/Rating');
const Product = require('../models/Product');
const router = express.Router();

// Get ratings for a product
router.get('/product/:productId', async (req, res) => {
  try {
    const ratings = await Rating.find({ 
      product: req.params.productId,
      isApproved: true 
    }).populate('user', 'name');
    
    res.json({
      success: true,
      data: ratings
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching ratings',
      error: error.message
    });
  }
});

// Create rating
router.post('/', async (req, res) => {
  try {
    const { productId, rating, review } = req.body;

    // Check if product exists
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // For demo, we'll auto-approve ratings
    // In real app, you'd check user authentication and admin approval
    const newRating = await Rating.create({
      product: productId,
      user: '65a1b2c3d4e5f6a7b8c9d0e1', // Demo user ID
      rating,
      review,
      isApproved: true // Auto-approve for demo
    });

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully',
      data: newRating
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error creating review',
      error: error.message
    });
  }
});

// Admin: Get pending ratings
router.get('/admin/pending', async (req, res) => {
  try {
    const ratings = await Rating.find({ isApproved: false })
      .populate('user', 'name')
      .populate('product', 'name');
    
    res.json({
      success: true,
      data: ratings
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching pending ratings',
      error: error.message
    });
  }
});

// Admin: Approve rating
router.patch('/:id/approve', async (req, res) => {
  try {
    const rating = await Rating.findByIdAndUpdate(
      req.params.id,
      { isApproved: true },
      { new: true }
    );
    
    res.json({
      success: true,
      data: rating
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error approving rating',
      error: error.message
    });
  }
});

module.exports = router;