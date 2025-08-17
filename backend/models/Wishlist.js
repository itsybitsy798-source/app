const mongoose = require('mongoose');

/**
 * Wishlist Schema
 */
const wishlistSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  addedAt: {
    type: Date,
    default: Date.now
  },
  
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  
  notes: {
    type: String,
    maxlength: [500, 'Notes cannot exceed 500 characters'],
    trim: true
  }
}, {
  timestamps: true
});


wishlistSchema.index({ userId: 1, productId: 1 }, { unique: true });


wishlistSchema.statics.getUserWishlist = function(userId) {
  return this.find({ userId })
    .populate('productId')
    .sort({ addedAt: -1 });
};

wishlistSchema.statics.addToWishlist = async function(userId, productId, options = {}) {
  try {
    const wishlistItem = await this.create({
      userId,
      productId,
      ...options
    });
    
    return await this.findById(wishlistItem._id).populate('productId');
  } catch (error) {
    if (error.code === 11000) {
      throw new Error('Product already in wishlist');
    }
    throw error;
  }
};

wishlistSchema.statics.removeFromWishlist = function(userId, productId) {
  return this.findOneAndDelete({ userId, productId });
};

wishlistSchema.statics.clearWishlist = function(userId) {
  return this.deleteMany({ userId });
};

wishlistSchema.statics.getWishlistCount = function(userId) {
  return this.countDocuments({ userId });
};

wishlistSchema.statics.isInWishlist = async function(userId, productId) {
  const item = await this.findOne({ userId, productId });
  return !!item;
};

module.exports = mongoose.model('Wishlist', wishlistSchema);