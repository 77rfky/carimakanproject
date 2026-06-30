'use strict';
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Restaurant = sequelize.define('Restaurant', {
  id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
  owner_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  name: { type: DataTypes.STRING(150), allowNull: false },
  slug: { type: DataTypes.STRING(200), allowNull: false, unique: true },
  description: { type: DataTypes.TEXT, allowNull: true },
  phone: { type: DataTypes.STRING(20), allowNull: true },
  email: { type: DataTypes.STRING(191), allowNull: true },
  image: { type: DataTypes.STRING(255), allowNull: true },
  banner: { type: DataTypes.STRING(255), allowNull: true },
  full_address: { type: DataTypes.TEXT, allowNull: false },
  province: { type: DataTypes.STRING(100), allowNull: true },
  city: { type: DataTypes.STRING(100), allowNull: true },
  district: { type: DataTypes.STRING(100), allowNull: true },
  postal_code: { type: DataTypes.STRING(10), allowNull: true },
  latitude: { type: DataTypes.DECIMAL(10, 8), allowNull: true },
  longitude: { type: DataTypes.DECIMAL(11, 8), allowNull: true },
  opening_time: { type: DataTypes.TIME, allowNull: true },
  closing_time: { type: DataTypes.TIME, allowNull: true },
  is_open: { type: DataTypes.BOOLEAN, defaultValue: true },
  is_verified: { type: DataTypes.BOOLEAN, defaultValue: false },
  rating_average: { type: DataTypes.DECIMAL(3, 2), defaultValue: 0 },
  total_reviews: { type: DataTypes.INTEGER.UNSIGNED, defaultValue: 0 },
  min_order: { type: DataTypes.INTEGER.UNSIGNED, defaultValue: 0 },
  estimated_delivery_time: { type: DataTypes.INTEGER.UNSIGNED, defaultValue: 30, comment: 'in minutes' },
  deleted_at: { type: DataTypes.DATE, allowNull: true },
}, { tableName: 'restaurants', timestamps: true, paranoid: true, underscored: true });

module.exports = Restaurant;
