const mongoose = require('mongoose');

const ratingSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.ObjectId,
    ref: 'Product',
    required: true
  },
  user: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true
  },
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  review: String,
  isApproved: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Update product ratings when a new rating is saved
ratingSchema.post('save', async function() {
  const Product = mongoose.model('Product');
  const stats = await this.constructor.aggregate([
    {
      $match: { product: this.product, isApproved: true }
    },
    {
      $group: {
        _id: '$product',
        nRating: { $sum: 1 },
        avgRating: { $avg: '$rating' }
      }
    }
  ]);

  if (stats.length > 0) {
    await Product.findByIdAndUpdate(this.product, {
      ratingsQuantity: stats[0].nRating,
      ratingsAverage: stats[0].avgRating
    });
  }
});

module.exports = mongoose.model('Rating', ratingSchema);