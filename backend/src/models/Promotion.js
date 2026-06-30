'use strict';
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const FlashSale = sequelize.define('FlashSale', {
  id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
  title: { type: DataTypes.STRING(150), allowNull: false },
  description: { type: DataTypes.TEXT, allowNull: true },
  banner_image: { type: DataTypes.STRING(255), allowNull: true },
  start_date: { type: DataTypes.DATE, allowNull: false },
  end_date: { type: DataTypes.DATE, allowNull: false },
  is_active: { type: DataTypes.BOOLEAN, defaultValue: true },
  total_quota: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
  quota_used: { type: DataTypes.INTEGER.UNSIGNED, defaultValue: 0 },
  max_per_user: { type: DataTypes.INTEGER.UNSIGNED, defaultValue: 1 },
}, { tableName: 'flash_sales', timestamps: true, underscored: true });

const FlashSaleItem = sequelize.define('FlashSaleItem', {
  id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
  flash_sale_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  food_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  discount_type: { type: DataTypes.ENUM('percentage', 'nominal'), defaultValue: 'percentage' },
  discount_value: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  flash_price: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  original_price: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  quota: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
  quota_used: { type: DataTypes.INTEGER.UNSIGNED, defaultValue: 0 },
  max_per_user: { type: DataTypes.INTEGER.UNSIGNED, defaultValue: 1 },
}, { tableName: 'flash_sale_items', timestamps: true, underscored: true });

const Promotion = sequelize.define('Promotion', {
  id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
  restaurant_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
  food_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
  title: { type: DataTypes.STRING(150), allowNull: false },
  description: { type: DataTypes.TEXT, allowNull: true },
  promo_type: {
    type: DataTypes.ENUM('percentage', 'nominal', 'buy1get1', 'restaurant'),
    allowNull: false,
  },
  discount_value: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
  start_date: { type: DataTypes.DATE, allowNull: true },
  end_date: { type: DataTypes.DATE, allowNull: true },
  is_active: { type: DataTypes.BOOLEAN, defaultValue: true },
  deleted_at: { type: DataTypes.DATE, allowNull: true },
}, { tableName: 'promotions', timestamps: true, paranoid: true, underscored: true });

module.exports = { FlashSale, FlashSaleItem, Promotion };
