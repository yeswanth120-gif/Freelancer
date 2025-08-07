import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { Server } from 'socket.io';

// Import database configuration
import connectDB, { checkDatabaseHealth, initializeIndexes } from './config/database.js';

// Import routes
import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import projectRoutes from './routes/projects.js';
import applicationRoutes from './routes/applications.js';
import chatRoutes from './routes/chat.js';
import freelancerRoutes from './routes/freelancer.js';
import adminRoutes from './routes/admin.js';
import databaseRoutes from './routes/database.js';

dotenv.config();

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// MongoDB Connection
const initializeDatabase = async () => {
  try {
    await connectDB();
    
    // Wait a moment for connection to stabilize
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Initialize database indexes for better performance
    await initializeIndexes();
    
    // Check database health
    const health = await checkDatabaseHealth();
    console.log(`💓 Database Health: ${health.status}`);
    
  } catch (error) {
    console.error('💥 Database initialization failed:', error.message);
    console.log('⚠️  Server will continue in limited mode without database features');
  }
};

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/freelancer', freelancerRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/database', databaseRoutes);

// Make io available to routes
app.set('io', io);

// Root route
app.get('/', (req, res) => {
  res.json({ message: 'SB Works API is running!' });
});

// Socket.IO for real-time communication
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // Join project-specific rooms for chat
  socket.on('join-project', (projectId) => {
    socket.join(`project_${projectId}`);
    console.log(`User ${socket.id} joined project room: project_${projectId}`);
  });

  // Leave project room
  socket.on('leave-project', (projectId) => {
    socket.leave(`project_${projectId}`);
    console.log(`User ${socket.id} left project room: project_${projectId}`);
  });

  // Handle chat messages
  socket.on('send-message', (data) => {
    socket.to(`project_${data.projectId}`).emit('receive-message', data);
  });

  // Handle typing indicators
  socket.on('typing', (data) => {
    socket.to(`project_${data.projectId}`).emit('user-typing', {
      userId: data.userId,
      username: data.username
    });
  });

  socket.on('stop-typing', (data) => {
    socket.to(`project_${data.projectId}`).emit('user-stop-typing', {
      userId: data.userId
    });
  });

  // Handle notifications
  socket.on('join-notifications', (userId) => {
    socket.join(`user_${userId}`);
    console.log(`User ${socket.id} joined notification room: user_${userId}`);
  });

  // Handle project updates
  socket.on('project-update', (data) => {
    socket.to(`project_${data.projectId}`).emit('project-updated', data);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!' });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

const PORT = process.env.PORT || 5000;

// Initialize database and start server
const startServer = async () => {
  // Initialize database
  await initializeDatabase();
  
  server.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`🌐 Frontend URL: http://localhost:3000`);
    console.log(`🔗 Backend URL: http://localhost:${PORT}`);
    console.log(`📊 API Endpoints available at: http://localhost:${PORT}/api`);
  });
};

startServer();
