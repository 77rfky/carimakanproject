'use strict';
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Payment = sequelize.define('Payment', {
  id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
  order_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, unique: true },
  transaction_id: { type: DataTypes.STRING(100), allowNull: true, unique: true },
  snap_token: { type: DataTypes.TEXT, allowNull: true },
  snap_redirect_url: { type: DataTypes.TEXT, allowNull: true },
  payment_type: { type: DataTypes.STRING(50), allowNull: true },
  payment_status: {
    type: DataTypes.ENUM('pending', 'settlement', 'capture', 'deny', 'cancel', 'expire', 'refund'),
    defaultValue: 'pending',
  },
  gross_amount: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  va_number: { type: DataTypes.STRING(50), allowNull: true },
  bank: { type: DataTypes.STRING(20), allowNull: true },
  fraud_status: { type: DataTypes.STRING(20), allowNull: true },
  paid_at: { type: DataTypes.DATE, allowNull: true },
  expired_at: { type: DataTypes.DATE, allowNull: true },
}, { tableName: 'payments', timestamps: true, underscored: true });

const PaymentLog = sequelize.define('PaymentLog', {
  id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
  payment_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  event_type: { type: DataTypes.STRING(50), allowNull: false },
  payload: { type: DataTypes.JSON, allowNull: true },
  status: { type: DataTypes.STRING(20), allowNull: true },
}, { tableName: 'payment_logs', timestamps: true, underscored: true, updatedAt: false });

module.exports = { Payment, PaymentLog };
