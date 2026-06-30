const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
const swaggerUi = require('swagger-ui-express');

const logger = require('./src/config/logger');
const { errorHandler, notFoundHandler } = require('./src/middlewares/error.middleware');
const { defaultLimiter } = require('./src/middlewares/rateLimit.middleware');
const swaggerSpec = require('./src/docs/swagger');

// Import routes (will be created soon)
const routes = require('./src/routes');

const app = express();

// Security Middlewares
app.use(helmet({ crossOriginResourcePolicy: false })); // allow serving images cross-origin
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(defaultLimiter);

// Logging Middleware
app.use(morgan('combined', {
  stream: { write: (message) => logger.info(message.trim()) },
  skip: (req, res) => process.env.NODE_ENV === 'test',
}));

// Body Parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static uploads
app.use('/uploads', express.static(path.join(__dirname, 'src/uploads')));

// Swagger Documentation
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// API Routes
app.use('/api', routes);

// Health Check
app.get('/api/health', (req, res) => {
  res.status(200).json({ success: true, message: 'Server is healthy and running' });
});

// Fallback Handlers
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
