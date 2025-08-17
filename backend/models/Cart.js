const mongoose = require('mongoose');

/**
 * Cart Schema
 * Stores user's shopping cart items with quantities
 */
const cartSchema = new mongoose.Schema({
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

  quantity: {
    type: Number,
    required: true,
    min: [1, 'Quantity must be at least 1'],
    max: [99, 'Quantity cannot exceed 99']
  },
 
  priceAtAdd: {
    type: Number,
    required: true,
    min: [0, 'Price cannot be negative']
  },
 
  addedAt: {
    type: Date,
    default: Date.now
  },
  
  variant: {
    size: String,
    color: String,
    model: String
  }
}, {
  timestamps: true
});

cartSchema.index({ userId: 1, productId: 1 }, { unique: true });

cartSchema.virtual('totalPrice').get(function() {
  return this.quantity * this.priceAtAdd;
});

cartSchema.statics.getUserCart = function(userId) {
  return this.find({ userId })
    .populate('productId')
    .sort({ addedAt: -1 });
};

cartSchema.statics.addToCart = async function(userId, productId, quantity = 1, priceAtAdd) {
  try {
    const existingItem = await this.findOne({ userId, productId });
    
    if (existingItem) {

      existingItem.quantity += quantity;

      if (existingItem.quantity > 99) {
        existingItem.quantity = 99;
      }
      
      return await existingItem.save();
    } else {
      const cartItem = await this.create({
        userId,
        productId,
        quantity,
        priceAtAdd
      });
      
      return await this.findById(cartItem._id).populate('productId');
    }
  } catch (error) {
    throw error;
  }
};

cartSchema.statics.updateCartItem = async function(userId, productId, quantity) {
  if (quantity <= 0) {
    return this.removeFromCart(userId, productId);
  }
  
  const cartItem = await this.findOne({ userId, productId });
  
  if (!cartItem) {
    throw new Error('Cart item not found');
  }
  
  cartItem.quantity = Math.min(quantity, 99);
  return await cartItem.save();
};

cartSchema.statics.removeFromCart = function(userId, productId) {
  return this.findOneAndDelete({ userId, productId });
};

cartSchema.statics.clearCart = function(userId) {
  return this.deleteMany({ userId });
};

cartSchema.statics.getCartTotal = async function(userId) {
  const cartItems = await this.find({ userId }).populate('productId');
  
  return cartItems.reduce((total, item) => {
    const price = item.productId?.price || item.priceAtAdd;
    return total + (price * item.quantity);
  }, 0);
};

cartSchema.statics.getCartCount = function(userId) {
  return this.countDocuments({ userId });
};

cartSchema.statics.getCartItemsCount = async function(userId) {
  const cartItems = await this.find({ userId });
  return cartItems.reduce((count, item) => count + item.quantity, 0);
};

module.exports = mongoose.model('Cart', cartSchema);