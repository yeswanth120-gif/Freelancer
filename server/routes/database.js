import express from 'express';
import mongoose from 'mongoose';
import { checkDatabaseHealth } from '../config/database.js';

const router = express.Router();

// Database health check endpoint
router.get('/health', async (req, res) => {
  try {
    const health = await checkDatabaseHealth();
    
    const response = {
      status: 'success',
      database: health,
      connection: {
        readyState: mongoose.connection.readyState,
        host: mongoose.connection.host,
        name: mongoose.connection.name
      },
      collections: {}
    };
    
    // Get collection stats
    if (mongoose.connection.readyState === 1) {
      const db = mongoose.connection.db;
      const collections = await db.listCollections().toArray();
      
      for (const collection of collections) {
        const stats = await db.collection(collection.name).stats();
        response.collections[collection.name] = {
          documents: stats.count,
          size: stats.size,
          indexes: stats.nindexes
        };
      }
    }
    
    res.json(response);
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Database health check failed',
      error: error.message
    });
  }
});

// Database statistics endpoint
router.get('/stats', async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        status: 'error',
        message: 'Database not connected'
      });
    }
    
    const User = mongoose.model('User');
    const Project = mongoose.model('Project');
    const Application = mongoose.model('Application');
    const Chat = mongoose.model('Chat');
    const FreelancerProfile = mongoose.model('FreelancerProfile');
    
    const stats = {
      users: {
        total: await User.countDocuments(),
        clients: await User.countDocuments({ userType: 'client' }),
        freelancers: await User.countDocuments({ userType: 'freelancer' }),
        admins: await User.countDocuments({ userType: 'admin' }),
        verified: await User.countDocuments({ isVerified: true }),
        active: await User.countDocuments({ isActive: true })
      },
      projects: {
        total: await Project.countDocuments(),
        open: await Project.countDocuments({ status: 'open' }),
        inProgress: await Project.countDocuments({ status: 'in_progress' }),
        completed: await Project.countDocuments({ status: 'completed' }),
        cancelled: await Project.countDocuments({ status: 'cancelled' })
      },
      applications: {
        total: await Application.countDocuments(),
        pending: await Application.countDocuments({ status: 'pending' }),
        accepted: await Application.countDocuments({ status: 'accepted' }),
        rejected: await Application.countDocuments({ status: 'rejected' })
      },
      chats: {
        total: await Chat.countDocuments(),
        active: await Chat.countDocuments({ isActive: true })
      },
      freelancerProfiles: {
        total: await FreelancerProfile.countDocuments(),
        beginner: await FreelancerProfile.countDocuments({ experience: 'Beginner' }),
        intermediate: await FreelancerProfile.countDocuments({ experience: 'Intermediate' }),
        expert: await FreelancerProfile.countDocuments({ experience: 'Expert' })
      }
    };
    
    res.json({
      status: 'success',
      data: stats,
      timestamp: new Date()
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to get database statistics',
      error: error.message
    });
  }
});

export default router;
