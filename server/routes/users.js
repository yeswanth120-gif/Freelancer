import express from 'express';
import { auth, authorize } from '../middleware/auth.js';
import User from '../models/User.js';

const router = express.Router();

// @route   GET /api/users/freelancers
// @desc    Get all freelancers
// @access  Public
router.get('/freelancers', async (req, res) => {
  try {
    const { skills, rating, page = 1, limit = 10 } = req.query;
    const query = { userType: 'freelancer', isActive: true };

    // Filter by skills if provided
    if (skills) {
      const skillsArray = skills.split(',').map(skill => skill.trim());
      query.skills = { $in: skillsArray };
    }

    // Filter by minimum rating if provided
    if (rating) {
      query.rating = { $gte: parseFloat(rating) };
    }

    const freelancers = await User.find(query)
      .select('-password')
      .sort({ rating: -1, completedProjects: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await User.countDocuments(query);

    res.json({
      success: true,
      freelancers,
      pagination: {
        current: page,
        total: Math.ceil(total / limit),
        count: freelancers.length,
        totalFreelancers: total
      }
    });
  } catch (error) {
    console.error('Get freelancers error:', error);
    res.status(500).json({
      message: 'Server error while fetching freelancers',
      error: error.message
    });
  }
});

// @route   GET /api/users/profile/:id
// @desc    Get user profile by ID
// @access  Public
router.get('/profile/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      success: true,
      user
    });
  } catch (error) {
    console.error('Get user profile error:', error);
    res.status(500).json({
      message: 'Server error while fetching user profile',
      error: error.message
    });
  }
});

// @route   PUT /api/users/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', auth, async (req, res) => {
  try {
    const { username, bio, skills } = req.body;
    const updateData = {};

    if (username) updateData.username = username;
    if (bio) updateData.bio = bio;
    if (skills) {
      updateData.skills = Array.isArray(skills) 
        ? skills 
        : skills.split(',').map(skill => skill.trim());
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      updateData,
      { new: true, runValidators: true }
    ).select('-password');

    res.json({
      success: true,
      message: 'Profile updated successfully',
      user
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      message: 'Server error while updating profile',
      error: error.message
    });
  }
});

// @route   GET /api/users/stats
// @desc    Get platform statistics
// @access  Public
router.get('/stats', async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ isActive: true });
    const totalFreelancers = await User.countDocuments({ 
      userType: 'freelancer', 
      isActive: true 
    });
    const totalClients = await User.countDocuments({ 
      userType: 'client', 
      isActive: true 
    });

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalFreelancers,
        totalClients
      }
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({
      message: 'Server error while fetching statistics',
      error: error.message
    });
  }
});

// @route   DELETE /api/users/account
// @desc    Deactivate user account
// @access  Private
router.delete('/account', auth, async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.user._id, { isActive: false });

    res.json({
      success: true,
      message: 'Account deactivated successfully'
    });
  } catch (error) {
    console.error('Deactivate account error:', error);
    res.status(500).json({
      message: 'Server error while deactivating account',
      error: error.message
    });
  }
});

export default router;
