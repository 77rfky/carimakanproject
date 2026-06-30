'use strict';
const { sequelize } = require('../config/database');

// Import all models
const Role = require('./Role');
const User = require('./User');
const RefreshToken = require('./RefreshToken');
const UserProfile = require('./UserProfile');
const UserAddress = require('./UserAddress');
const Restaurant = require('./Restaurant');
const RestaurantImage = require('./RestaurantImage');
const Category = require('./Category');
const Food = require('./Food');
const { FoodImage, FoodView, Favorite } = require('./FoodExtras');
const { Cart, CartItem } = require('./Cart');
const { Order, OrderItem, OrderStatusHistory } = require('./Order');
const { Payment, PaymentLog } = require('./Payment');
const { FlashSale, FlashSaleItem, Promotion } = require('./Promotion');
const { Voucher, VoucherUsage } = require('./Voucher');
const { Review, Notification, Banner, ActivityLog } = require('./Misc');

// ==================== ASSOCIATIONS ====================

// Role <-> User
Role.hasMany(User, { foreignKey: 'role_id', as: 'users' });
User.belongsTo(Role, { foreignKey: 'role_id', as: 'role' });

// User <-> RefreshToken
User.hasMany(RefreshToken, { foreignKey: 'user_id', as: 'refreshTokens' });
RefreshToken.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// User <-> UserProfile
User.hasOne(UserProfile, { foreignKey: 'user_id', as: 'profile' });
UserProfile.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// User <-> UserAddress
User.hasMany(UserAddress, { foreignKey: 'user_id', as: 'addresses' });
UserAddress.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// User (owner) <-> Restaurant
User.hasMany(Restaurant, { foreignKey: 'owner_id', as: 'restaurants' });
Restaurant.belongsTo(User, { foreignKey: 'owner_id', as: 'owner' });

// Restaurant <-> RestaurantImage
Restaurant.hasMany(RestaurantImage, { foreignKey: 'restaurant_id', as: 'images' });
RestaurantImage.belongsTo(Restaurant, { foreignKey: 'restaurant_id', as: 'restaurant' });

// Restaurant <-> Food
Restaurant.hasMany(Food, { foreignKey: 'restaurant_id', as: 'foods' });
Food.belongsTo(Restaurant, { foreignKey: 'restaurant_id', as: 'restaurant' });

// Category <-> Food
Category.hasMany(Food, { foreignKey: 'category_id', as: 'foods' });
Food.belongsTo(Category, { foreignKey: 'category_id', as: 'category' });

// Food <-> FoodImage
Food.hasMany(FoodImage, { foreignKey: 'food_id', as: 'images' });
FoodImage.belongsTo(Food, { foreignKey: 'food_id', as: 'food' });

// Food <-> FoodView
Food.hasMany(FoodView, { foreignKey: 'food_id', as: 'views' });
FoodView.belongsTo(Food, { foreignKey: 'food_id', as: 'food' });

// User <-> Favorite <-> Food
User.hasMany(Favorite, { foreignKey: 'user_id', as: 'favorites' });
Food.hasMany(Favorite, { foreignKey: 'food_id', as: 'favoritedBy' });
Favorite.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
Favorite.belongsTo(Food, { foreignKey: 'food_id', as: 'food' });

// User <-> Cart
User.hasOne(Cart, { foreignKey: 'user_id', as: 'cart' });
Cart.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
Cart.belongsTo(Restaurant, { foreignKey: 'restaurant_id', as: 'restaurant' });

// Cart <-> CartItem
Cart.hasMany(CartItem, { foreignKey: 'cart_id', as: 'items' });
CartItem.belongsTo(Cart, { foreignKey: 'cart_id', as: 'cart' });
CartItem.belongsTo(Food, { foreignKey: 'food_id', as: 'food' });

// User <-> Order
User.hasMany(Order, { foreignKey: 'user_id', as: 'orders' });
Order.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
Restaurant.hasMany(Order, { foreignKey: 'restaurant_id', as: 'orders' });
Order.belongsTo(Restaurant, { foreignKey: 'restaurant_id', as: 'restaurant' });
Order.belongsTo(Voucher, { foreignKey: 'voucher_id', as: 'voucher' });

// Order <-> OrderItem
Order.hasMany(OrderItem, { foreignKey: 'order_id', as: 'items' });
OrderItem.belongsTo(Order, { foreignKey: 'order_id', as: 'order' });
OrderItem.belongsTo(Food, { foreignKey: 'food_id', as: 'food' });

// Order <-> OrderStatusHistory
Order.hasMany(OrderStatusHistory, { foreignKey: 'order_id', as: 'statusHistories' });
OrderStatusHistory.belongsTo(Order, { foreignKey: 'order_id', as: 'order' });

// Order <-> Payment
Order.hasOne(Payment, { foreignKey: 'order_id', as: 'payment' });
Payment.belongsTo(Order, { foreignKey: 'order_id', as: 'order' });
Payment.hasMany(PaymentLog, { foreignKey: 'payment_id', as: 'logs' });
PaymentLog.belongsTo(Payment, { foreignKey: 'payment_id', as: 'payment' });

// FlashSale <-> FlashSaleItem
FlashSale.hasMany(FlashSaleItem, { foreignKey: 'flash_sale_id', as: 'items' });
FlashSaleItem.belongsTo(FlashSale, { foreignKey: 'flash_sale_id', as: 'flashSale' });
FlashSaleItem.belongsTo(Food, { foreignKey: 'food_id', as: 'food' });
Food.hasMany(FlashSaleItem, { foreignKey: 'food_id', as: 'flashSaleItems' });

// Voucher <-> VoucherUsage
Voucher.hasMany(VoucherUsage, { foreignKey: 'voucher_id', as: 'usages' });
VoucherUsage.belongsTo(Voucher, { foreignKey: 'voucher_id', as: 'voucher' });
VoucherUsage.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
VoucherUsage.belongsTo(Order, { foreignKey: 'order_id', as: 'order' });

// Review
User.hasMany(Review, { foreignKey: 'user_id', as: 'reviews' });
Food.hasMany(Review, { foreignKey: 'food_id', as: 'reviews' });
Review.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
Review.belongsTo(Food, { foreignKey: 'food_id', as: 'food' });
Review.belongsTo(Order, { foreignKey: 'order_id', as: 'order' });
Review.belongsTo(OrderItem, { foreignKey: 'order_item_id', as: 'orderItem' });

// Notification
User.hasMany(Notification, { foreignKey: 'user_id', as: 'notifications' });
Notification.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// Promotion
Promotion.belongsTo(Restaurant, { foreignKey: 'restaurant_id', as: 'restaurant' });
Promotion.belongsTo(Food, { foreignKey: 'food_id', as: 'food' });

// ActivityLog
ActivityLog.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

module.exports = {
  sequelize,
  Role, User, RefreshToken,
  UserProfile, UserAddress,
  Restaurant, RestaurantImage,
  Category, Food, FoodImage, FoodView, Favorite,
  Cart, CartItem,
  Order, OrderItem, OrderStatusHistory,
  Payment, PaymentLog,
  FlashSale, FlashSaleItem, Promotion,
  Voucher, VoucherUsage,
  Review, Notification, Banner, ActivityLog,
};
