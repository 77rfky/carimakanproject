'use strict';
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Order = sequelize.define('Order', {
  id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
  order_number: { type: DataTypes.STRING(50), allowNull: false, unique: true },
  user_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  restaurant_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  voucher_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },

  // Snapshot address
  recipient_name: { type: DataTypes.STRING(100), allowNull: false },
  recipient_phone: { type: DataTypes.STRING(20), allowNull: false },
  full_address: { type: DataTypes.TEXT, allowNull: false },
  province: { type: DataTypes.STRING(100), allowNull: true },
  city: { type: DataTypes.STRING(100), allowNull: true },
  district: { type: DataTypes.STRING(100), allowNull: true },
  postal_code: { type: DataTypes.STRING(10), allowNull: true },
  latitude: { type: DataTypes.DECIMAL(10, 8), allowNull: true },
  longitude: { type: DataTypes.DECIMAL(11, 8), allowNull: true },

  // Pricing
  subtotal: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  delivery_fee: { type: DataTypes.INTEGER.UNSIGNED, defaultValue: 0 },
  service_fee: { type: DataTypes.INTEGER.UNSIGNED, defaultValue: 2000 },
  discount_amount: { type: DataTypes.INTEGER.UNSIGNED, defaultValue: 0 },
  total_amount: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  delivery_distance: { type: DataTypes.DECIMAL(8, 2), allowNull: true, comment: 'in km' },

  // Status
  order_status: {
    type: DataTypes.ENUM('pending', 'confirmed', 'preparing', 'ready', 'delivering', 'completed', 'cancelled'),
    defaultValue: 'pending',
  },
  notes: { type: DataTypes.TEXT, allowNull: true },
  cancelled_reason: { type: DataTypes.TEXT, allowNull: true },
  estimated_delivery_at: { type: DataTypes.DATE, allowNull: true },
  delivered_at: { type: DataTypes.DATE, allowNull: true },
}, { tableName: 'orders', timestamps: true, underscored: true });

const OrderItem = sequelize.define('OrderItem', {
  id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
  order_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  food_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  // Snapshot product data
  food_name: { type: DataTypes.STRING(150), allowNull: false },
  food_image: { type: DataTypes.STRING(255), allowNull: true },
  food_price: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  quantity: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  subtotal: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  notes: { type: DataTypes.TEXT, allowNull: true },
}, { tableName: 'order_items', timestamps: true, underscored: true });

const OrderStatusHistory = sequelize.define('OrderStatusHistory', {
  id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
  order_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  status: {
    type: DataTypes.ENUM('pending', 'confirmed', 'preparing', 'ready', 'delivering', 'completed', 'cancelled'),
    allowNull: false,
  },
  notes: { type: DataTypes.TEXT, allowNull: true },
  created_by: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
}, { tableName: 'order_status_histories', timestamps: true, underscored: true, updatedAt: false });

module.exports = { Order, OrderItem, OrderStatusHistory };
