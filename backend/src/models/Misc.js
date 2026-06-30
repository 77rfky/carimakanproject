'use strict';
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Review = sequelize.define('Review', {
  id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
  user_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  food_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  order_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  order_item_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  rating: { type: DataTypes.TINYINT.UNSIGNED, allowNull: false, validate: { min: 1, max: 5 } },
  comment: { type: DataTypes.TEXT, allowNull: true },
  image: { type: DataTypes.STRING(255), allowNull: true },
  is_visible: { type: DataTypes.BOOLEAN, defaultValue: true },
}, {
  tableName: 'reviews',
  timestamps: true,
  underscored: true,
  indexes: [{ unique: true, fields: ['user_id', 'order_item_id'] }],
});

const Notification = sequelize.define('Notification', {
  id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
  user_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  title: { type: DataTypes.STRING(255), allowNull: false },
  message: { type: DataTypes.TEXT, allowNull: false },
  type: {
    type: DataTypes.ENUM('order', 'payment', 'promo', 'flash_sale', 'voucher', 'system'),
    defaultValue: 'system',
  },
  reference_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
  reference_type: { type: DataTypes.STRING(50), allowNull: true },
  is_read: { type: DataTypes.BOOLEAN, defaultValue: false },
  read_at: { type: DataTypes.DATE, allowNull: true },
}, { tableName: 'notifications', timestamps: true, underscored: true, updatedAt: false });

const Banner = sequelize.define('Banner', {
  id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
  title: { type: DataTypes.STRING(150), allowNull: false },
  description: { type: DataTypes.TEXT, allowNull: true },
  image_url: { type: DataTypes.STRING(255), allowNull: false },
  target_url: { type: DataTypes.STRING(500), allowNull: true },
  sort_order: { type: DataTypes.INTEGER.UNSIGNED, defaultValue: 0 },
  is_active: { type: DataTypes.BOOLEAN, defaultValue: true },
  start_date: { type: DataTypes.DATE, allowNull: true },
  end_date: { type: DataTypes.DATE, allowNull: true },
  deleted_at: { type: DataTypes.DATE, allowNull: true },
}, { tableName: 'banners', timestamps: true, paranoid: true, underscored: true });

const ActivityLog = sequelize.define('ActivityLog', {
  id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
  user_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
  action: { type: DataTypes.STRING(100), allowNull: false },
  module: { type: DataTypes.STRING(50), allowNull: false },
  description: { type: DataTypes.TEXT, allowNull: true },
  ip_address: { type: DataTypes.STRING(45), allowNull: true },
  user_agent: { type: DataTypes.STRING(255), allowNull: true },
  old_value: { type: DataTypes.JSON, allowNull: true },
  new_value: { type: DataTypes.JSON, allowNull: true },
}, { tableName: 'activity_logs', timestamps: true, underscored: true, updatedAt: false });

module.exports = { Review, Notification, Banner, ActivityLog };
