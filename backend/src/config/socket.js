const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const logger = require('./logger');

let io;

const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.SOCKET_CORS_ORIGIN || 'http://localhost:5173',
      methods: ['GET', 'POST'],
      credentials: true,
    },
    transports: ['websocket', 'polling'],
  });

  // JWT Authentication Middleware for Socket.io
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.split(' ')[1];
    if (!token) {
      // Allow guest connections for public events (flash sale, etc.)
      socket.userId = null;
      socket.userRole = 'guest';
      return next();
    }
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.id;
      socket.userRole = decoded.role;
      return next();
    } catch (err) {
      socket.userId = null;
      socket.userRole = 'guest';
      return next();
    }
  });

  io.on('connection', (socket) => {
    logger.info(`Socket connected: ${socket.id} | User: ${socket.userId || 'guest'}`);

    // User joins their own notification room
    if (socket.userId) {
      socket.join(`user:${socket.userId}`);
      logger.debug(`User ${socket.userId} joined room user:${socket.userId}`);
    }

    // Join specific order room for tracking
    socket.on('join:order_room', (orderId) => {
      if (socket.userId) {
        socket.join(`order:${orderId}`);
        logger.debug(`User ${socket.userId} joined order room: order:${orderId}`);
      }
    });

    // Owner joins their restaurant room
    socket.on('join:owner_room', (restaurantId) => {
      if (socket.userRole === 'owner' || socket.userRole === 'admin') {
        socket.join(`restaurant:${restaurantId}`);
        logger.debug(`Owner joined restaurant room: restaurant:${restaurantId}`);
      }
    });

    // Mark notification as read via socket
    socket.on('notification:read', (notificationId) => {
      logger.debug(`Notification ${notificationId} marked read by user ${socket.userId}`);
    });

    socket.on('disconnect', (reason) => {
      logger.info(`Socket disconnected: ${socket.id} | Reason: ${reason}`);
    });

    socket.on('error', (error) => {
      logger.error(`Socket error: ${error.message}`);
    });
  });

  return io;
};

const getIO = () => {
  if (!io) {
    throw new Error('Socket.io not initialized. Call initSocket(server) first.');
  }
  return io;
};

// Emit helpers
const emitToUser = (userId, event, data) => {
  if (io) io.to(`user:${userId}`).emit(event, data);
};

const emitToOrder = (orderId, event, data) => {
  if (io) io.to(`order:${orderId}`).emit(event, data);
};

const emitToRestaurant = (restaurantId, event, data) => {
  if (io) io.to(`restaurant:${restaurantId}`).emit(event, data);
};

const emitToAll = (event, data) => {
  if (io) io.emit(event, data);
};

module.exports = { initSocket, getIO, emitToUser, emitToOrder, emitToRestaurant, emitToAll };
