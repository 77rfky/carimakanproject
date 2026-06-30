'use strict';
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const FoodImage = sequelize.define('FoodImage', {
  id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
  food_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  image_url: { type: DataTypes.STRING(255), allowNull: false },
  sort_order: { type: DataTypes.INTEGER.UNSIGNED, defaultValue: 0 },
  is_primary: { type: DataTypes.BOOLEAN, defaultValue: false },
}, { tableName: 'food_images', timestamps: true, underscored: true });

const FoodView = sequelize.define('FoodView', {
  id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
  food_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  user_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
  ip_address: { type: DataTypes.STRING(45), allowNull: true },
  viewed_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
}, { tableName: 'food_views', timestamps: false, underscored: true });

const Favorite = sequelize.define('Favorite', {
  id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
  user_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  food_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
}, {
  tableName: 'favorites',
  timestamps: true,
  underscored: true,
  indexes: [{ unique: true, fields: ['user_id', 'food_id'] }],
});

module.exports = { FoodImage, FoodView, Favorite };
