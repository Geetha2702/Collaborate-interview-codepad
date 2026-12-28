require('dotenv').config();
const http = require('http');
const express = require('express');
const cors = require('cors');
const { rateLimit } = require('express-rate-limit');
const { Server } = require('socket.io');

const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const roomRoutes = require('./routes/roomRoutes');
const codeRoutes = require('./routes/codeRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const aiRoutes = require('./routes/aiRoutes');
const { runCode } = require('./controllers/codeController');
const { protect, optionalProtect } = require('./middleware/authMiddleware');
const Session = require('./models/Session');
const registerSocketHandlers = require('./sockets/socketHandler');

const app = express();
app.set('trust proxy', 1); // Required behind Render/Vercel reverse proxies for express-rate-limit
const server = http.createServer(app);

// Allow frontend origin
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim().replace(/\/+$/, ''))
  .filter(Boolean);

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    callback(new Error(`CORS blocked for origin: ${origin}`));
  },
  credentials: true,
};

// Socket.io setup
const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    methods: ['GET', 'POST', 'PATCH', 'DELETE'],
    credentials: true,
  },
});

registerSocketHandlers(io);

// Express middleware
app.use(cors(corsOptions));
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/api/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'Collaborative Interview & Code Pad API',
    timestamp: new Date().toISOString(),
  });
});

// Security: API rate limiters
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many authentication attempts. Please try again in a few minutes.' },
});

const runLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many code executions in a minute. Please wait a moment.' },
});

// API Routes
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/code', codeRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/ai', runLimiter, aiRoutes);
// Alias matching /api/run spec directly
app.post('/api/run', runLimiter, optionalProtect, runCode);
// Archived ended sessions from MongoDB `sessions` collection
app.get('/api/sessions', protect, async (req, res, next) => {
  try {
    const sessions = await Session.find({ hostId: req.user._id }).sort({ endedAt: -1 }).limit(50);
    res.status(200).json({ sessions });
  } catch (err) {
    next(err);
  }
});

// 404 fallback
app.use('/api/*', (_req, res) => {
  res.status(404).json({ message: 'API endpoint not found.' });
});

// Global error handler
app.use((err, _req, res, _next) => {
  console.error('Server error:', err.message);
  res.status(err.status || 500).json({
    message: err.message || 'Internal server error.',
  });
});

// Start server after connecting to MongoDB
const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  server.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📡 Socket.io ready for origins: ${allowedOrigins.join(', ')}`);
  });
});
