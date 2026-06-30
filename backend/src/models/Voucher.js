'use strict';
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Voucher = sequelize.define('Voucher', {
  id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
  code: { type: DataTypes.STRING(50), allowNull: false, unique: true },
  description: { type: DataTypes.TEXT, allowNull: true },
  discount_type: { type: DataTypes.ENUM('percentage', 'nominal'), allowNull: false },
  discount_value: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  min_purchase: { type: DataTypes.INTEGER.UNSIGNED, defaultValue: 0 },
  max_discount: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
  quota: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
  quota_used: { type: DataTypes.INTEGER.UNSIGNED, defaultValue: 0 },
  max_per_user: { type: DataTypes.INTEGER.UNSIGNED, defaultValue: 1 },
  start_date: { type: DataTypes.DATE, allowNull: true },
  end_date: { type: DataTypes.DATE, allowNull: true },
  is_active: { type: DataTypes.BOOLEAN, defaultValue: true },
  deleted_at: { type: DataTypes.DATE, allowNull: true },
}, { tableName: 'vouchers', timestamps: true, paranoid: true, underscored: true });

const VoucherUsage = sequelize.define('VoucherUsage', {
  id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
  voucher_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  user_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  order_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  discount_amount: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
}, { tableName: 'voucher_usages', timestamps: true, underscored: true, updatedAt: false });

module.exports = { Voucher, VoucherUsage };
