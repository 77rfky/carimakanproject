const { snap, coreApi } = require('../config/midtrans');
const { Payment, Order, PaymentLog, User } = require('../models');
const { emitToUser, emitToOrder } = require('../config/socket');
const emailService = require('./email.service');
const logger = require('../config/logger');

class PaymentService {
  async createMidtransTransaction(order, items, customerDetails) {
    const itemDetails = items.map((item) => ({
      id: item.food_id.toString(),
      price: item.food_price,
      quantity: item.quantity,
      name: item.food_name.substring(0, 50), // Midtrans limit
    }));

    if (order.delivery_fee > 0) {
      itemDetails.push({ id: 'DELIVERY', price: order.delivery_fee, quantity: 1, name: 'Ongkos Kirim' });
    }
    if (order.service_fee > 0) {
      itemDetails.push({ id: 'SERVICE', price: order.service_fee, quantity: 1, name: 'Biaya Layanan' });
    }
    if (order.discount_amount > 0) {
      itemDetails.push({ id: 'DISCOUNT', price: -order.discount_amount, quantity: 1, name: 'Diskon / Voucher' });
    }

    const parameter = {
      transaction_details: {
        order_id: order.order_number,
        gross_amount: order.total_amount,
      },
      item_details: itemDetails,
      customer_details: {
        first_name: customerDetails.name,
        email: customerDetails.email,
        phone: customerDetails.phone,
        shipping_address: {
          first_name: customerDetails.name,
          phone: customerDetails.phone,
          address: order.full_address,
          city: order.city,
          postal_code: order.postal_code,
          country_code: 'IDN',
        },
      },
    };

    try {
      // Return a dummy token if we don't have real API keys
      if (process.env.MIDTRANS_SERVER_KEY && process.env.MIDTRANS_SERVER_KEY.includes('xxxxxxxx')) {
        logger.info(`Using Dummy Midtrans Token for Order ${order.order_number}`);
        return {
          transaction_id: order.order_number,
          token: `dummy-snap-token-${order.order_number}`,
          redirect_url: `http://localhost:5175/orders/${order.id}`, // fallback to order page
        };
      }

      const transaction = await snap.createTransaction(parameter);
      return {
        transaction_id: order.order_number, // using order_number as midtrans order_id
        token: transaction.token,
        redirect_url: transaction.redirect_url,
      };
    } catch (error) {
      logger.error('Midtrans API Error:', error.message);
      throw new Error('Gagal menginisiasi pembayaran gateway');
    }
  }

  async handleWebhook(notificationData) {
    try {
      const statusResponse = await coreApi.transaction.notification(notificationData);
      
      const orderNumber = statusResponse.order_id;
      const transactionStatus = statusResponse.transaction_status;
      const fraudStatus = statusResponse.fraud_status;
      const paymentType = statusResponse.payment_type;
      
      logger.info(`Midtrans Webhook: ${orderNumber} - Status: ${transactionStatus}`);

      const order = await Order.findOne({ where: { order_number: orderNumber } });
      if (!order) throw new Error(`Order ${orderNumber} tidak ditemukan`);

      const payment = await Payment.findOne({ where: { order_id: order.id } });
      if (!payment) throw new Error(`Payment untuk order ${orderNumber} tidak ditemukan`);

      // Log webhook event
      await PaymentLog.create({
        payment_id: payment.id,
        event_type: 'webhook',
        payload: statusResponse,
        status: transactionStatus,
      });

      // Update payment details
      const updates = { payment_status: transactionStatus, payment_type: paymentType };
      if (statusResponse.transaction_id) updates.transaction_id = statusResponse.transaction_id;
      if (statusResponse.va_numbers && statusResponse.va_numbers.length > 0) {
        updates.va_number = statusResponse.va_numbers[0].va_number;
        updates.bank = statusResponse.va_numbers[0].bank;
      }

      let newOrderStatus = null;

      if (transactionStatus === 'capture' || transactionStatus === 'settlement') {
        if (fraudStatus === 'challenge') {
          updates.payment_status = 'challenge';
        } else {
          updates.paid_at = new Date();
          newOrderStatus = 'confirmed';
        }
      } else if (transactionStatus === 'deny' || transactionStatus === 'cancel' || transactionStatus === 'expire') {
        newOrderStatus = 'cancelled';
        updates.payment_status = 'cancel'; // unify failed status
      }

      await payment.update(updates);

      // If order status needs to be updated based on payment
      if (newOrderStatus && order.order_status === 'pending') {
        const orderService = require('./order.service');
        await orderService.updateOrderStatus(order.id, newOrderStatus, null, `Pembayaran ${transactionStatus}`);
        
        if (newOrderStatus === 'confirmed') {
          const user = await User.findByPk(order.user_id);
          emailService.sendPaymentSuccessEmail(user, order).catch(e => logger.warn(e));
          emitToUser(order.user_id, 'payment:success', { order_id: order.id });
        }
      }

      return { status: 'success' };
    } catch (error) {
      logger.error('Webhook Error:', error.message);
      throw error;
    }
  }
}

module.exports = new PaymentService();
