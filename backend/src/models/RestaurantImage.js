'use strict';
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const RestaurantImage = sequelize.define('RestaurantImage', {
  id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
  restaurant_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  image_url: { type: DataTypes.STRING(255), allowNull: false },
  caption: { type: DataTypes.STRING(255), allowNull: true },
  sort_order: { type: DataTypes.INTEGER.UNSIGNED, defaultValue: 0 },
}, { tableName: 'restaurant_images', timestamps: true, underscored: true });

module.exports = RestaurantImage;
