import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import { createServer } from 'http';
import { Server } from 'socket.io';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { errorHandler, notFound } from './middleware/errorMiddleware.js';
import authRoutes from './routes/authRoutes.js';
import incidentRoutes from './routes/incidentRoutes.js';
import geoFenceRoutes from './routes/geoFenceRoutes.js';
import identityRoutes from './routes/identityRoutes.js';
import userRoutes from './routes/userRoutes.js';
import { connectDB, sequelize } from './config/db.js';
import logger from './utils/logger.js';

// Load environment variables
dotenv.config();

// Get directory name in ES module
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize Express app
const app = express();
const httpServer = createServer(app);

// Initialize Socket.IO
const io = new Server(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true,
  },
  // Enable HTTP long-polling as fallback
  transports: ['websocket', 'polling'],
});

// Make io accessible to routes
app.set('io', io);

// Connect to SQLite database
connectDB();

// Request logging middleware
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.originalUrl}`, {
    query: req.query,
    body: req.body,
    ip: req.ip,
    userAgent: req.get('user-agent'),
  });
  next();
});

// Security middleware
app.use(helmet({
  contentSecurityPolicy: process.env.NODE_ENV === 'production' ? {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'"],
      imgSrc: ["'self'", 'data:', 'blob:'],
      connectSrc: ["'self'", process.env.FRONTEND_URL || 'http://localhost:5173'],
    },
  } : false, // Disable strict CSP in development to work with Vite
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));

app.use(compression());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Increase JSON and URL-encoded payload size limit
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Serve static files from the public directory
app.use('/uploads', express.static(path.join(__dirname, '../../public/uploads')));

// Logging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Socket.IO connection handler
io.on('connection', (socket) => {
  logger.info(`New socket connection: ${socket.id}`);

  // Handle user joining their room
  socket.on('join', (userId) => {
    if (userId) {
      socket.join(`user:${userId}`);
      logger.info(`User ${userId} joined their room`);

      // Notify user of successful connection
      socket.emit('connected', {
        success: true,
        message: 'Connected to real-time service',
        userId,
      });
    }
  });

  // Handle joining incident room
  socket.on('joinIncident', (incidentId) => {
    if (incidentId) {
      socket.join(`incident:${incidentId}`);
      logger.info(`Socket ${socket.id} joined incident room: ${incidentId}`);
    }
  });

  // Handle joining authorities room
  socket.on('joinAuthorities', () => {
    socket.join('authorities');
    logger.info(`Socket ${socket.id} joined authorities room`);
  });

  // Handle disconnection
  socket.on('disconnect', (reason) => {
    logger.info(`Socket disconnected: ${socket.id} - ${reason}`);

    // Clean up any rooms this socket was in
    Object.keys(socket.rooms).forEach(room => {
      if (room !== socket.id) {
        socket.leave(room);
      }
    });
  });

  // Handle errors
  socket.on('error', (error) => {
    logger.error(`Socket error: ${error.message}`, { error });
  });
});

// Handle Socket.IO server errors
io.engine.on('connection_error', (err) => {
  logger.error('Socket.IO connection error:', {
    message: err.message,
    code: err.code,
    context: err.context,
  });
});

// API Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/incidents', incidentRoutes);
app.use('/api/v1/geo-fences', geoFenceRoutes);
app.use('/api/v1/identity', identityRoutes);
app.use('/api/v1/users', userRoutes);

// Serve static assets in production
if (process.env.NODE_ENV === 'production') {
  // Set static folder
  app.use(express.static(path.join(__dirname, '../../frontend/build')));

  app.get('*', (req, res) => {
    res.sendFile(path.resolve(__dirname, '../../frontend/build', 'index.html'));
  });
}

// Health check endpoint
app.get('/api/health', async (req, res) => {
  const status = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memoryUsage: process.memoryUsage(),
    env: process.env.NODE_ENV || 'development',
    nodeVersion: process.version,
    platform: process.platform,
  };

  // Check database connection
  try {
    await sequelize.authenticate();
    status.database = 'connected';
  } catch (error) {
    status.database = 'disconnected';
    return res.status(503).json({
      ...status,
      status: 'error',
      message: 'Database connection error',
    });
  }

  // Check Redis connection if used
  // Add other service health checks here

  res.status(200).json(status);
});

// API documentation
app.get('/api-docs', (req, res) => {
  res.sendFile(path.join(__dirname, '../../public/docs/api-docs.html'));
});

// Error handling middleware
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 4000;

// Start server
const server = httpServer.listen(PORT, () => {
  logger.info(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
  logger.info(`API Documentation: http://localhost:${PORT}/api-docs`);
  logger.info(`Health Check: http://localhost:${PORT}/api/health`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  logger.error(`Unhandled Rejection: ${err.message}`, { stack: err.stack });

  // Close server gracefully
  server.close(() => {
    logger.info('Server closed due to unhandled rejection');
    process.exit(1);
  });
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  logger.error(`Uncaught Exception: ${err.message}`, { stack: err.stack });

  // Close server gracefully
  server.close(() => {
    logger.info('Server closed due to uncaught exception');
    process.exit(1);
  });
});

// Handle SIGTERM (for Docker, Kubernetes, etc.)
process.on('SIGTERM', () => {
  logger.info('SIGTERM received. Shutting down gracefully');

  server.close(() => {
    logger.info('Process terminated');
  });
});

// Handle process exit
process.on('exit', (code) => {
  logger.info(`Process exiting with code ${code}`);

  // Close database connection
  if (sequelize) {
    sequelize.close().then(() => {
      logger.info('SQLite database connection closed');
    });
  }
});
