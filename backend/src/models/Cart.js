'use strict';
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Cart = sequelize.define('Cart', {
  id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
  user_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, unique: true },
  restaurant_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
}, { tableName: 'carts', timestamps: true, underscored: true });

const CartItem = sequelize.define('CartItem', {
  id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
  cart_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  food_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  quantity: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 1 },
  notes: { type: DataTypes.TEXT, allowNull: true },
}, { tableName: 'cart_items', timestamps: true, underscored: true });

module.exports = { Cart, CartItem };
