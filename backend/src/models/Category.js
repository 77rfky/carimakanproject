'use strict';
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Category = sequelize.define('Category', {
  id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(100), allowNull: false, unique: true },
  slug: { type: DataTypes.STRING(120), allowNull: false, unique: true },
  icon: { type: DataTypes.STRING(10), allowNull: true, comment: 'emoji icon' },
  image: { type: DataTypes.STRING(255), allowNull: true },
  description: { type: DataTypes.TEXT, allowNull: true },
  sort_order: { type: DataTypes.INTEGER.UNSIGNED, defaultValue: 0 },
  is_active: { type: DataTypes.BOOLEAN, defaultValue: true },
  deleted_at: { type: DataTypes.DATE, allowNull: true },
}, { tableName: 'categories', timestamps: true, paranoid: true, underscored: true });

module.exports = Category;
