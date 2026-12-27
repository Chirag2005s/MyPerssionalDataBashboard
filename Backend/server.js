const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const dotenv = require('dotenv');
const rateLimit = require('express-rate-limit');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorMiddleware');

// Load environment variables
dotenv.config();

// Connect to MongoDB Atlas
const Task = require('./models/Task');

const cleanupExpiredDoneTasks = async () => {
  try {
    const cutoff = new Date(Date.now() - 5 * 60 * 60 * 1000);
    await Task.deleteMany({
      status: 'Done',
      $or: [
        { completedAt: { $lte: cutoff } },
        { completedAt: null, updatedAt: { $lte: cutoff } },
      ],
    });
  } catch (err) {
    console.error(`Done task cleanup error: ${err.message}`);
  }
};

connectDB().then(() => {
  cleanupExpiredDoneTasks();
  setInterval(cleanupExpiredDoneTasks, 5 * 60 * 1000); // Sweep every 5 minutes
});

const app = express();

// Body parser
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Cookie parser
app.use(cookieParser());

// CORS configuration
const allowedOrigins = [
  process.env.FRONTEND_URL || 'http://localhost:5173',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5174',
];

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin || allowedOrigins.indexOf(origin) !== -1) {
        callback(null, true);
      } else {
        callback(null, true); // Allow during local development
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  })
);

// Rate limiter for API protection
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // Limit each IP to 1000 requests per 15 mins
  message: { success: false, message: 'Too many requests from this IP, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api', limiter);

// Health check endpoint
app.get('/', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    message: 'DevFlow API Server is running',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

// Mount Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/tasks', require('./routes/taskRoutes'));
app.use('/api/schedule', require('./routes/scheduleRoutes'));
app.use('/api/projects', require('./routes/projectRoutes'));
app.use('/api/focus-sessions', require('./routes/focusRoutes'));
app.use('/api/roadmaps', require('./routes/roadmapRoutes'));
app.use('/api/notes', require('./routes/noteRoutes'));
app.use('/api/analytics', require('./routes/analyticsRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));
app.use('/api/companies', require('./routes/companyRoutes'));
app.use('/api/ai', require('./routes/aiRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));

// Centralized Error Handler
app.use(errorHandler);

const PORT = process.env.PORT || 7023;

const server = app.listen(PORT, () => {
  console.log(`🚀 DevFlow Backend running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error(`Unhandled Rejection Error: ${err.message}`);
});

module.exports = app;