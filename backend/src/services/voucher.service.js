const { Op } = require('sequelize');
const { Voucher, VoucherUsage, User, Order } = require('../models');
const { paginate, buildMeta } = require('../utils/pagination');

class VoucherService {
  async getActiveVouchers(query) {
    const { page, limit, offset, order } = paginate(query);
    const now = new Date();

    const { count, rows } = await Voucher.findAndCountAll({
      where: {
        is_active: true,
        start_date: { [Op.lte]: now },
        end_date: { [Op.gte]: now },
        deleted_at: null,
      },
      order,
      limit,
      offset,
    });
    return { data: rows, meta: buildMeta(count, page, limit) };
  }

  async validateVoucher(code, userId, subtotal) {
    const now = new Date();
    const voucher = await Voucher.findOne({
      where: { code, is_active: true, deleted_at: null },
    });

    if (!voucher) {
      const err = new Error('Voucher tidak ditemukan atau tidak aktif'); err.statusCode = 404; err.errorCode = 'ERR_VOUCHER_INVALID'; throw err;
    }

    if (voucher.start_date > now || voucher.end_date < now) {
      const err = new Error('Voucher sudah expired atau belum aktif'); err.statusCode = 400; err.errorCode = 'ERR_VOUCHER_INVALID'; throw err;
    }

    if (voucher.quota && voucher.quota_used >= voucher.quota) {
      const err = new Error('Kuota voucher sudah habis'); err.statusCode = 400; err.errorCode = 'ERR_VOUCHER_INVALID'; throw err;
    }

    if (subtotal < voucher.min_purchase) {
      const err = new Error(`Minimal pembelian untuk menggunakan voucher ini adalah Rp ${voucher.min_purchase}`);
      err.statusCode = 400; err.errorCode = 'ERR_VOUCHER_INVALID'; throw err;
    }

    const usageCount = await VoucherUsage.count({ where: { voucher_id: voucher.id, user_id: userId } });
    if (usageCount >= voucher.max_per_user) {
      const err = new Error(`Anda sudah menggunakan voucher ini melebihi batas maksimal (${voucher.max_per_user} kali)`);
      err.statusCode = 400; err.errorCode = 'ERR_VOUCHER_INVALID'; throw err;
    }

    let discountAmount = 0;
    if (voucher.discount_type === 'nominal') {
      discountAmount = voucher.discount_value;
    } else {
      discountAmount = (subtotal * voucher.discount_value) / 100;
      if (voucher.max_discount && discountAmount > voucher.max_discount) {
        discountAmount = voucher.max_discount;
      }
    }

    return {
      voucher_id: voucher.id,
      code: voucher.code,
      discount_amount: Math.floor(discountAmount),
      description: voucher.description,
    };
  }

  async recordUsage(voucherId, userId, orderId, discountAmount, transaction = null) {
    await VoucherUsage.create({
      voucher_id: voucherId,
      user_id: userId,
      order_id: orderId,
      discount_amount: discountAmount,
    }, { transaction });

    await Voucher.increment('quota_used', { where: { id: voucherId }, transaction });
  }
}

module.exports = new VoucherService();
