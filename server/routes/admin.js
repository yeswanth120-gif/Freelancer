import express from 'express';
import { auth, authorize } from '../middleware/auth.js';
import User from '../models/User.js';
import Project from '../models/Project.js';
import Application from '../models/Application.js';
import FreelancerProfile from '../models/FreelancerProfile.js';
import Chat from '../models/Chat.js';

const router = express.Router();

// @route   GET /api/admin/dashboard
// @desc    Get admin dashboard statistics
// @access  Private (Admin only)
router.get('/dashboard', auth, authorize('admin'), async (req, res) => {
  try {
    // Get various statistics
    const [
      totalUsers,
      totalClients,
      totalFreelancers,
      totalProjects,
      openProjects,
      inProgressProjects,
      completedProjects,
      totalApplications,
      pendingApplications
    ] = await Promise.all([
      User.countDocuments({ isActive: true }),
      User.countDocuments({ userType: 'client', isActive: true }),
      User.countDocuments({ userType: 'freelancer', isActive: true }),
      Project.countDocuments(),
      Project.countDocuments({ status: 'open' }),
      Project.countDocuments({ status: 'in-progress' }),
      Project.countDocuments({ status: 'completed' }),
      Application.countDocuments(),
      Application.countDocuments({ status: 'pending' })
    ]);

    // Get recent activities (last 30 days)
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    
    const [
      newUsersThisMonth,
      newProjectsThisMonth,
      newApplicationsThisMonth
    ] = await Promise.all([
      User.countDocuments({ createdAt: { $gte: thirtyDaysAgo }, isActive: true }),
      Project.countDocuments({ createdAt: { $gte: thirtyDaysAgo } }),
      Application.countDocuments({ createdAt: { $gte: thirtyDaysAgo } })
    ]);

    // Calculate revenue (assuming 5% platform fee)
    const completedProjectsWithBudget = await Project.find({ 
      status: 'completed' 
    }).select('budget');
    
    const totalRevenue = completedProjectsWithBudget.reduce((sum, project) => {
      return sum + (project.budget * 0.05); // 5% platform fee
    }, 0);

    res.json({
      success: true,
      dashboard: {
        users: {
          total: totalUsers,
          clients: totalClients,
          freelancers: totalFreelancers,
          newThisMonth: newUsersThisMonth
        },
        projects: {
          total: totalProjects,
          open: openProjects,
          inProgress: inProgressProjects,
          completed: completedProjects,
          newThisMonth: newProjectsThisMonth
        },
        applications: {
          total: totalApplications,
          pending: pendingApplications,
          newThisMonth: newApplicationsThisMonth
        },
        revenue: {
          total: totalRevenue,
          thisMonth: 0 // You can calculate this based on completed projects this month
        }
      }
    });
  } catch (error) {
    console.error('Get admin dashboard error:', error);
    res.status(500).json({
      message: 'Server error while fetching dashboard data',
      error: error.message
    });
  }
});

// @route   GET /api/admin/users
// @desc    Get all users with filters
// @access  Private (Admin only)
router.get('/users', auth, authorize('admin'), async (req, res) => {
  try {
    const { 
      userType, 
      isActive, 
      page = 1, 
      limit = 20,
      search = '',
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const query = {};

    // Filter by user type
    if (userType && userType !== 'all') {
      query.userType = userType;
    }

    // Filter by active status
    if (isActive !== undefined) {
      query.isActive = isActive === 'true';
    }

    // Search by username or email
    if (search) {
      query.$or = [
        { username: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const users = await User.find(query)
      .select('-password')
      .sort(sortOptions)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await User.countDocuments(query);

    res.json({
      success: true,
      users,
      pagination: {
        current: parseInt(page),
        total: Math.ceil(total / limit),
        count: users.length,
        totalUsers: total
      }
    });
  } catch (error) {
    console.error('Get admin users error:', error);
    res.status(500).json({
      message: 'Server error while fetching users',
      error: error.message
    });
  }
});

// @route   PUT /api/admin/users/:userId/status
// @desc    Update user active status
// @access  Private (Admin only)
router.put('/users/:userId/status', auth, authorize('admin'), async (req, res) => {
  try {
    const { userId } = req.params;
    const { isActive } = req.body;

    const user = await User.findByIdAndUpdate(
      userId,
      { isActive },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      success: true,
      message: `User ${isActive ? 'activated' : 'deactivated'} successfully`,
      user
    });
  } catch (error) {
    console.error('Update user status error:', error);
    res.status(500).json({
      message: 'Server error while updating user status',
      error: error.message
    });
  }
});

// @route   GET /api/admin/projects
// @desc    Get all projects with filters
// @access  Private (Admin only)
router.get('/projects', auth, authorize('admin'), async (req, res) => {
  try {
    const { 
      status, 
      category,
      page = 1, 
      limit = 20,
      search = '',
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const query = {};

    // Filter by status
    if (status && status !== 'all') {
      query.status = status;
    }

    // Filter by category
    if (category && category !== 'all') {
      query.category = category;
    }

    // Search by title or description
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const projects = await Project.find(query)
      .populate('client', 'username email')
      .populate('freelancer', 'username email')
      .sort(sortOptions)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Project.countDocuments(query);

    res.json({
      success: true,
      projects,
      pagination: {
        current: parseInt(page),
        total: Math.ceil(total / limit),
        count: projects.length,
        totalProjects: total
      }
    });
  } catch (error) {
    console.error('Get admin projects error:', error);
    res.status(500).json({
      message: 'Server error while fetching projects',
      error: error.message
    });
  }
});

// @route   DELETE /api/admin/projects/:projectId
// @desc    Delete project (admin override)
// @access  Private (Admin only)
router.delete('/projects/:projectId', auth, authorize('admin'), async (req, res) => {
  try {
    const { projectId } = req.params;
    const { reason } = req.body;

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Delete associated applications and chats
    await Promise.all([
      Application.deleteMany({ project: projectId }),
      Chat.deleteMany({ project: projectId }),
      Project.findByIdAndDelete(projectId)
    ]);

    // Log the deletion (in a real app, you'd want to keep audit logs)
    console.log(`Admin ${req.user.username} deleted project ${projectId}. Reason: ${reason || 'No reason provided'}`);

    res.json({
      success: true,
      message: 'Project deleted successfully'
    });
  } catch (error) {
    console.error('Delete project error:', error);
    res.status(500).json({
      message: 'Server error while deleting project',
      error: error.message
    });
  }
});

// @route   GET /api/admin/applications
// @desc    Get all applications with filters
// @access  Private (Admin only)
router.get('/applications', auth, authorize('admin'), async (req, res) => {
  try {
    const { 
      status,
      page = 1, 
      limit = 20,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const query = {};

    // Filter by status
    if (status && status !== 'all') {
      query.status = status;
    }

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const applications = await Application.find(query)
      .populate('freelancer', 'username email')
      .populate('project', 'title budget client')
      .populate({
        path: 'project',
        populate: {
          path: 'client',
          select: 'username email'
        }
      })
      .sort(sortOptions)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Application.countDocuments(query);

    res.json({
      success: true,
      applications,
      pagination: {
        current: parseInt(page),
        total: Math.ceil(total / limit),
        count: applications.length,
        totalApplications: total
      }
    });
  } catch (error) {
    console.error('Get admin applications error:', error);
    res.status(500).json({
      message: 'Server error while fetching applications',
      error: error.message
    });
  }
});

// @route   GET /api/admin/reports/user-activity
// @desc    Get user activity report
// @access  Private (Admin only)
router.get('/reports/user-activity', auth, authorize('admin'), async (req, res) => {
  try {
    const { days = 30 } = req.query;
    const daysAgo = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const userActivity = await User.aggregate([
      {
        $match: {
          createdAt: { $gte: daysAgo }
        }
      },
      {
        $group: {
          _id: {
            date: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
            userType: "$userType"
          },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { "_id.date": 1 }
      }
    ]);

    res.json({
      success: true,
      userActivity
    });
  } catch (error) {
    console.error('Get user activity report error:', error);
    res.status(500).json({
      message: 'Server error while fetching user activity report',
      error: error.message
    });
  }
});

// @route   GET /api/admin/reports/revenue
// @desc    Get revenue report
// @access  Private (Admin only)
router.get('/reports/revenue', auth, authorize('admin'), async (req, res) => {
  try {
    const { days = 30 } = req.query;
    const daysAgo = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const revenueData = await Project.aggregate([
      {
        $match: {
          status: 'completed',
          updatedAt: { $gte: daysAgo }
        }
      },
      {
        $group: {
          _id: {
            date: { $dateToString: { format: "%Y-%m-%d", date: "$updatedAt" } }
          },
          totalRevenue: { $sum: { $multiply: ["$budget", 0.05] } }, // 5% platform fee
          projectCount: { $sum: 1 }
        }
      },
      {
        $sort: { "_id.date": 1 }
      }
    ]);

    res.json({
      success: true,
      revenueData
    });
  } catch (error) {
    console.error('Get revenue report error:', error);
    res.status(500).json({
      message: 'Server error while fetching revenue report',
      error: error.message
    });
  }
});

export default router;
