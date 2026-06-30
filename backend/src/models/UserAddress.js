'use strict';
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const UserAddress = sequelize.define('UserAddress', {
  id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
  user_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  label: { type: DataTypes.STRING(50), allowNull: false, defaultValue: 'Rumah' },
  recipient_name: { type: DataTypes.STRING(100), allowNull: false },
  recipient_phone: { type: DataTypes.STRING(20), allowNull: false },
  full_address: { type: DataTypes.TEXT, allowNull: false },
  province: { type: DataTypes.STRING(100), allowNull: true },
  city: { type: DataTypes.STRING(100), allowNull: true },
  district: { type: DataTypes.STRING(100), allowNull: true },
  postal_code: { type: DataTypes.STRING(10), allowNull: true },
  latitude: { type: DataTypes.DECIMAL(10, 8), allowNull: true },
  longitude: { type: DataTypes.DECIMAL(11, 8), allowNull: true },
  is_primary: { type: DataTypes.BOOLEAN, defaultValue: false },
  notes: { type: DataTypes.TEXT, allowNull: true },
}, { tableName: 'user_addresses', timestamps: true, underscored: true });

module.exports = UserAddress;
