'use strict';
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Food = sequelize.define('Food', {
  id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
  restaurant_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  category_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  name: { type: DataTypes.STRING(150), allowNull: false },
  slug: { type: DataTypes.STRING(200), allowNull: false, unique: true },
  description: { type: DataTypes.TEXT, allowNull: true },
  price: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, comment: 'in IDR' },
  promo_price: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
  image: { type: DataTypes.STRING(255), allowNull: true },
  ingredients: { type: DataTypes.TEXT, allowNull: true },
  recipe_video: { type: DataTypes.STRING(255), allowNull: true },
  stock: { type: DataTypes.INTEGER.UNSIGNED, defaultValue: 0 },
  is_available: { type: DataTypes.BOOLEAN, defaultValue: true },
  is_featured: { type: DataTypes.BOOLEAN, defaultValue: false },
  rating_average: { type: DataTypes.DECIMAL(3, 2), defaultValue: 0 },
  total_reviews: { type: DataTypes.INTEGER.UNSIGNED, defaultValue: 0 },
  total_sold: { type: DataTypes.INTEGER.UNSIGNED, defaultValue: 0 },
  total_views: { type: DataTypes.INTEGER.UNSIGNED, defaultValue: 0 },
  weight: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true, comment: 'in grams' },
  deleted_at: { type: DataTypes.DATE, allowNull: true },
}, { tableName: 'foods', timestamps: true, paranoid: true, underscored: true });

module.exports = Food;
