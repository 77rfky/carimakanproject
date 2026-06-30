require('dotenv').config();
process.on('uncaughtException', (err) => console.error('UNCAUGHT EXCEPTION:', err));
process.on('unhandledRejection', (reason) => console.error('UNHANDLED REJECTION:', reason));
const http = require('http');
const app = require('./app');
const { connectDB } = require('./src/config/database');
const { initSocket } = require('./src/config/socket');
const { verifyMailer } = require('./src/config/mailer');
const logger = require('./src/config/logger');
const cron = require('node-cron');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    // 1. Connect to Database
    await connectDB();

    // 2. Verify Email SMTP Connection
    await verifyMailer();

    // 3. Create HTTP Server
    const server = http.createServer(app);

    // 4. Initialize Socket.io
    const io = initSocket(server);

    // 5. Setup Cron Jobs
    setupCronJobs(io);

    // 6. Start Server
    server.listen(PORT, () => {
      logger.info(`Server is running on ${process.env.BASE_URL || `http://localhost:${PORT}`}`);
      logger.info(`Swagger UI available at ${process.env.BASE_URL || `http://localhost:${PORT}`}/api/docs`);
    });

  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

const setupCronJobs = (io) => {
  // Check Flash Sale every minute
  cron.schedule('* * * * *', async () => {
    try {
      const flashSaleService = require('./src/services/flashSale.service');
      const expiredCount = await flashSaleService.checkExpiredFlashSales();
      if (expiredCount > 0) {
        logger.info(`[Cron] Processed ${expiredCount} expired flash sales`);
        io.emit('flash_sale:ended', { message: 'Flash sale has ended' });
      }
    } catch (err) {
      logger.error('[Cron] Error checking flash sales:', err.message);
    }
  });

  // Cleanup expired refresh tokens every midnight
  cron.schedule('0 0 * * *', async () => {
    try {
      const { RefreshToken } = require('./src/models');
      const { Op } = require('sequelize');
      const deleted = await RefreshToken.destroy({
        where: {
          [Op.or]: [
            { expires_at: { [Op.lt]: new Date() } },
            { revoked_at: { [Op.not]: null } }
          ]
        }
      });
      logger.info(`[Cron] Cleaned up ${deleted} expired/revoked refresh tokens`);
    } catch (err) {
      logger.error('[Cron] Error cleaning up refresh tokens:', err.message);
    }
  });
};

startServer();
