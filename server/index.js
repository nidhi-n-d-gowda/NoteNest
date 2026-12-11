const path = require('path');
const fs = require('fs');
const http = require('http');
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { Server } = require('socket.io');

const { connectDB, isDBConnected, getDBError } = require('./config/db');
const noteRoutes = require('./routes/noteRoutes');
const initSocket = require('./socket/socketHandler');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

// Load .env from project root (fallback to server/.env if present)
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config({ path: path.resolve(__dirname, '.env') });

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.NODE_ENV === 'production' ? false : '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
  },
});

// Make Socket.IO instance available inside Express controllers
app.set('io', io);
initSocket(io);

// Middleware
if (process.env.NODE_ENV !== 'production') {
  app.use(cors());
}
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/api/health', (req, res) => {
  const connected = isDBConnected();
  res.status(connected ? 200 : 503).json({
    success: connected,
    status: connected ? 'healthy' : 'database_unavailable',
    dbConnected: connected,
    message: connected ? 'NoteNest API is running' : getDBError(),
    timestamp: new Date().toISOString(),
  });
});

// REST API Routes
app.use('/api/notes', noteRoutes);

// 404 handler for unknown /api/* routes
app.use('/api', notFoundHandler);

// Serve production React build from client/dist
const clientDistPath = path.resolve(__dirname, '../client/dist');
const clientIndexHtml = path.join(clientDistPath, 'index.html');

if (fs.existsSync(clientIndexHtml)) {
  app.use(express.static(clientDistPath));

  app.get('*', (req, res) => {
    res.sendFile(clientIndexHtml);
  });
} else {
  app.get('/', (req, res) => {
    res.status(200).json({
      success: true,
      message: 'NoteNest API server is running. Build the client to serve the frontend.',
    });
  });
}

// Centralized error handling middleware
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(
        `[Server Error] Port ${PORT} is already in use. Stop the existing process on port ${PORT} or set a different PORT in .env.`
      );
      process.exit(1);
    }
    throw err;
  });

  server.listen(PORT, () => {
    console.log(`[Server] NoteNest running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
  });
};

startServer();
