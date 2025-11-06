const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const http = require('http');
const socketIo = require('socket.io');
const connectDB = require('./Utils/db');
const envConfig = require('./config.json');
const { protect } = require('./Middleware/authMiddleware');
const logger = require('./Utils/logger');
const { responseHelper } = require('./Utils/helpers');
const { HTTP_STATUS } = require('./Constants/config');

console.log('\n ============================================');
console.log(' =  Initializing Hotel Reservation System   =');
console.log(' ============================================');

// Determine environment
const NODE_ENV = process.env.NODE_ENV || 'dev';
const env = envConfig[NODE_ENV];

console.log(` = Environment               | ${NODE_ENV}          =`);
console.log(` = Port                      | ${env.PORT}         =`);
console.log(` = MongoDB URI configured    | ${env.MONGO_URI ? 'Yes' : 'No'}          =`);
console.log(' ============================================');

console.log(`
 ==           ======         ==  ==  ==   ==
 ====     ==  ==    ==    ==     == ==     =
 == ==   ====          ====   ==     ====  =  
 ==    ==     WELCOME    ==        ==  ==  =
 ==     ====          ====    ==    ====   = 
 ====     ==   ===   ==    =====     ==    =
 ==    ==     =====          ==    ====   ==
`);



// Only connect to MongoDB if not in test environment
if (NODE_ENV !== 'test') {
  console.log('\n Connecting to MongoDB...');
  console.log(' ============================================\n');

  connectDB(env.MONGO_URI);
  
  // Initialize scheduler service for automated tasks
  const { initializeScheduler } = require('./Services/schedulerService');
  initializeScheduler();
}

const app = express();
const server = http.createServer(app);

// Socket.IO setup
const io = socketIo(server, {
  cors: {
    origin: process.env.CORS_ORIGIN || "*",
    methods: ["GET", "POST"],
    credentials: true
  }
});

// Make io accessible globally
global.io = io;

// Socket.IO middleware for authentication
io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth.token;

    if (!token) {
      // Allow connection but mark as unauthenticated
      socket.userId = null;
      socket.userRole = null;
      return next();
    }

    // Verify token and get user
    const jwt = require('token');
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    socket.userId = decoded.id;
    socket.userRole = decoded.role;
 
    // Join user-specific room
    socket.join(`user_${decoded.id}`);

    next();
  } catch (error) {
    // Allow connection but mark as unauthenticated
    socket.userId = null;
    socket.userRole = null;
    next();
  }
});

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log(`User ${socket.userId} connected`);

  socket.on('disconnect', () => {
    console.log(`User ${socket.userId} disconnected`);
  });

  socket.on('joinRoom', (room) => {
    socket.join(room);
  });

  socket.on('leaveRoom', (room) => {
    socket.leave(room);
  });
});

// Security middleware
app.use(helmet());

// CORS configuration
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  credentials: true
}));

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logging middleware
if (NODE_ENV === 'dev') {
  app.use(morgan('dev'));
}

// Route imports
const customerRoutes = require("./Routes/customerRoutes");
const userRoutes = require("./Routes/authRoutes");
const propertyRoutes = require("./Routes/propertyRoutes");
const roomRoutes = require("./Routes/roomRoutes");
const reservationRoutes = require("./Routes/reservationRoutes");
const serviceRoutes = require("./Routes/serviceRoutes");
const paymentRoutes = require("./Routes/paymentRoutes");
const travelCompanyRoutes = require("./Routes/travelCompanyRoutes");
const travelCompanyReservationRoutes = require("./Routes/travelCompanyReservationRoutes");
const reportRoutes = require("./Routes/reportRoutes");
const notificationRoutes = require("./Routes/notificationRoutes");

// Health check route
app.get('/', (req, res) => {
  responseHelper.success(res, {
    status: 'running',
    environment: NODE_ENV,
    timestamp: new Date().toISOString()
  }, 'Hotel Reservation System API is running');
});

// API Routes
app.use('/api/auth', userRoutes);
app.use('/api/customers', protect, customerRoutes);
app.use('/api/properties', protect, propertyRoutes);
app.use('/api/rooms', protect, roomRoutes);
app.use('/api/reservations', protect, reservationRoutes);
app.use('/api/services', protect, serviceRoutes);
app.use('/api/payments', protect, paymentRoutes);
app.use('/api/travelcompanies', protect, travelCompanyRoutes);
app.use('/api/travelcompanyreservations', protect, travelCompanyReservationRoutes);
app.use('/api/reports', protect, reportRoutes);
app.use('/api/notifications', protect, notificationRoutes);

// 404 handler
app.use((req, res) => {
  responseHelper.error(res, `Route ${req.originalUrl} not found`, HTTP_STATUS.NOT_FOUND);
});

// Global error handler
app.use((err, req, res, next) => {
  logger.error(`Error: ${err.message}`);
  logger.error(err.stack);
  
  responseHelper.error(
    res, 
    err.message || 'Internal Server Error', 
    err.statusCode || HTTP_STATUS.INTERNAL_SERVER_ERROR
  );
});

const PORT = env.PORT || 5000;

// Only start server if not in test mode
if (NODE_ENV !== 'test') {
  console.log('\n Starting HTTP & WebSocket server...\n');

  server.listen(PORT, () => {
    console.log('========================================');
    console.log('SERVER READY');
    console.log('========================================');
    console.log(` Server listening on port ${PORT}`);
    console.log(` Local: http://localhost:${PORT}`);
    console.log(` Health check: http://localhost:${PORT}/`);
    console.log(` Auth endpoint: http://localhost:${PORT}/api/auth`);
    console.log('========================================');
    console.log(' Press Ctrl+C to stop the server');
    console.log('========================================\n');
    
    logger.info('Server started successfully');
  });
  
  server.on('error', (error) => {
    console.error('\n Server Error:', error.message);
    if (error.code === 'EADDRINUSE') {
      console.error(`\n Port ${PORT} is already in use. Please:`);
      console.error('   1. Stop the other process using this port');
      console.error('   2. Or change the PORT in config.json\n');
    }
    process.exit(1);
  });

  // Graceful shutdown
  process.on('SIGTERM', () => {
    logger.info('SIGTERM signal received: closing HTTP server');
    server.close(() => {
      logger.info('HTTP server closed');
      process.exit(0);
    });
  });

  process.on('SIGINT', () => {
    logger.info('SIGINT signal received: closing HTTP server');
    server.close(() => {
      logger.info('HTTP server closed');
      process.exit(0);
    });
  });
}

module.exports = app;
