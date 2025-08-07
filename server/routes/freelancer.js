import express from 'express';
import { auth, authorize } from '../middleware/auth.js';
import FreelancerProfile from '../models/FreelancerProfile.js';
import User from '../models/User.js';

const router = express.Router();

// @route   POST /api/freelancer/profile
// @desc    Create freelancer profile
// @access  Private (Freelancers only)
router.post('/profile', auth, authorize('freelancer'), async (req, res) => {
  try {
    const {
      title,
      hourlyRate,
      experience,
      specializations,
      languages,
      education,
      certifications,
      portfolio,
      availability,
      socialLinks
    } = req.body;

    // Check if profile already exists
    const existingProfile = await FreelancerProfile.findOne({ user: req.user._id });
    if (existingProfile) {
      return res.status(400).json({ message: 'Freelancer profile already exists' });
    }

    // Create freelancer profile
    const freelancerProfile = await FreelancerProfile.create({
      user: req.user._id,
      title,
      hourlyRate,
      experience,
      specializations: Array.isArray(specializations) ? specializations : [],
      languages: languages || [],
      education: education || [],
      certifications: certifications || [],
      portfolio: portfolio || [],
      availability: availability || { status: 'available' },
      socialLinks: socialLinks || {}
    });

    const populatedProfile = await FreelancerProfile.findById(freelancerProfile._id)
      .populate('user', 'username email bio skills profileImage');

    res.status(201).json({
      success: true,
      message: 'Freelancer profile created successfully',
      profile: populatedProfile
    });
  } catch (error) {
    console.error('Create freelancer profile error:', error);
    res.status(500).json({
      message: 'Server error while creating freelancer profile',
      error: error.message
    });
  }
});

// @route   GET /api/freelancer/profile/:userId
// @desc    Get freelancer profile by user ID
// @access  Public
router.get('/profile/:userId', async (req, res) => {
  try {
    const profile = await FreelancerProfile.findOne({ user: req.params.userId })
      .populate('user', 'username email bio skills profileImage rating completedProjects')
      .populate('reviews.client', 'username profileImage')
      .populate('reviews.project', 'title');

    if (!profile) {
      return res.status(404).json({ message: 'Freelancer profile not found' });
    }

    res.json({
      success: true,
      profile
    });
  } catch (error) {
    console.error('Get freelancer profile error:', error);
    res.status(500).json({
      message: 'Server error while fetching freelancer profile',
      error: error.message
    });
  }
});

// @route   PUT /api/freelancer/profile
// @desc    Update freelancer profile
// @access  Private (Profile owner only)
router.put('/profile', auth, authorize('freelancer'), async (req, res) => {
  try {
    const updateData = req.body;
    
    // Remove user field from update data (should not be changed)
    delete updateData.user;
    delete updateData.reviews;
    delete updateData.stats;

    const profile = await FreelancerProfile.findOneAndUpdate(
      { user: req.user._id },
      updateData,
      { new: true, runValidators: true }
    ).populate('user', 'username email bio skills profileImage');

    if (!profile) {
      return res.status(404).json({ message: 'Freelancer profile not found' });
    }

    res.json({
      success: true,
      message: 'Profile updated successfully',
      profile
    });
  } catch (error) {
    console.error('Update freelancer profile error:', error);
    res.status(500).json({
      message: 'Server error while updating freelancer profile',
      error: error.message
    });
  }
});

// @route   GET /api/freelancer/search
// @desc    Search freelancers with filters
// @access  Public
router.get('/search', async (req, res) => {
  try {
    const {
      skills,
      specializations,
      minRate,
      maxRate,
      experience,
      rating,
      availability,
      page = 1,
      limit = 10,
      sortBy = 'stats.averageRating',
      sortOrder = 'desc'
    } = req.query;

    const query = {};

    // Filter by specializations
    if (specializations) {
      const specializationsArray = specializations.split(',').map(s => s.trim());
      query.specializations = { $in: specializationsArray };
    }

    // Filter by hourly rate range
    if (minRate || maxRate) {
      query.hourlyRate = {};
      if (minRate) query.hourlyRate.$gte = parseFloat(minRate);
      if (maxRate) query.hourlyRate.$lte = parseFloat(maxRate);
    }

    // Filter by experience level
    if (experience) {
      query['experience.level'] = experience;
    }

    // Filter by minimum rating
    if (rating) {
      query['stats.averageRating'] = { $gte: parseFloat(rating) };
    }

    // Filter by availability
    if (availability) {
      query['availability.status'] = availability;
    }

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const profiles = await FreelancerProfile.find(query)
      .populate('user', 'username email bio skills profileImage rating completedProjects')
      .sort(sortOptions)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    // If skills filter is provided, also check user skills
    let filteredProfiles = profiles;
    if (skills) {
      const skillsArray = skills.split(',').map(s => s.trim().toLowerCase());
      filteredProfiles = profiles.filter(profile => {
        const userSkills = profile.user.skills.map(s => s.toLowerCase());
        const profileSpecializations = profile.specializations.map(s => s.toLowerCase());
        const allSkills = [...userSkills, ...profileSpecializations];
        return skillsArray.some(skill => 
          allSkills.some(profileSkill => profileSkill.includes(skill))
        );
      });
    }

    const total = await FreelancerProfile.countDocuments(query);

    res.json({
      success: true,
      profiles: filteredProfiles,
      pagination: {
        current: parseInt(page),
        total: Math.ceil(total / limit),
        count: filteredProfiles.length,
        totalProfiles: total
      }
    });
  } catch (error) {
    console.error('Search freelancers error:', error);
    res.status(500).json({
      message: 'Server error while searching freelancers',
      error: error.message
    });
  }
});

// @route   POST /api/freelancer/profile/portfolio
// @desc    Add portfolio item
// @access  Private (Profile owner only)
router.post('/profile/portfolio', auth, authorize('freelancer'), async (req, res) => {
  try {
    const { title, description, imageUrl, projectUrl, technologies, completedDate } = req.body;

    const profile = await FreelancerProfile.findOne({ user: req.user._id });
    if (!profile) {
      return res.status(404).json({ message: 'Freelancer profile not found' });
    }

    const portfolioItem = {
      title,
      description,
      imageUrl,
      projectUrl,
      technologies: Array.isArray(technologies) ? technologies : [],
      completedDate: completedDate || new Date()
    };

    profile.portfolio.push(portfolioItem);
    await profile.save();

    res.status(201).json({
      success: true,
      message: 'Portfolio item added successfully',
      portfolioItem: profile.portfolio[profile.portfolio.length - 1]
    });
  } catch (error) {
    console.error('Add portfolio item error:', error);
    res.status(500).json({
      message: 'Server error while adding portfolio item',
      error: error.message
    });
  }
});

// @route   PUT /api/freelancer/profile/portfolio/:itemId
// @desc    Update portfolio item
// @access  Private (Profile owner only)
router.put('/profile/portfolio/:itemId', auth, authorize('freelancer'), async (req, res) => {
  try {
    const { itemId } = req.params;
    const updateData = req.body;

    const profile = await FreelancerProfile.findOne({ user: req.user._id });
    if (!profile) {
      return res.status(404).json({ message: 'Freelancer profile not found' });
    }

    const portfolioItem = profile.portfolio.id(itemId);
    if (!portfolioItem) {
      return res.status(404).json({ message: 'Portfolio item not found' });
    }

    // Update portfolio item
    Object.assign(portfolioItem, updateData);
    await profile.save();

    res.json({
      success: true,
      message: 'Portfolio item updated successfully',
      portfolioItem
    });
  } catch (error) {
    console.error('Update portfolio item error:', error);
    res.status(500).json({
      message: 'Server error while updating portfolio item',
      error: error.message
    });
  }
});

// @route   DELETE /api/freelancer/profile/portfolio/:itemId
// @desc    Delete portfolio item
// @access  Private (Profile owner only)
router.delete('/profile/portfolio/:itemId', auth, authorize('freelancer'), async (req, res) => {
  try {
    const { itemId } = req.params;

    const profile = await FreelancerProfile.findOne({ user: req.user._id });
    if (!profile) {
      return res.status(404).json({ message: 'Freelancer profile not found' });
    }

    profile.portfolio.pull(itemId);
    await profile.save();

    res.json({
      success: true,
      message: 'Portfolio item deleted successfully'
    });
  } catch (error) {
    console.error('Delete portfolio item error:', error);
    res.status(500).json({
      message: 'Server error while deleting portfolio item',
      error: error.message
    });
  }
});

// @route   GET /api/freelancer/profile/my-profile
// @desc    Get current user's freelancer profile
// @access  Private (Freelancers only)
router.get('/profile/my-profile', auth, authorize('freelancer'), async (req, res) => {
  try {
    const profile = await FreelancerProfile.findOne({ user: req.user._id })
      .populate('user', 'username email bio skills profileImage')
      .populate('reviews.client', 'username profileImage')
      .populate('reviews.project', 'title');

    if (!profile) {
      return res.status(404).json({ message: 'Freelancer profile not found' });
    }

    res.json({
      success: true,
      profile
    });
  } catch (error) {
    console.error('Get my freelancer profile error:', error);
    res.status(500).json({
      message: 'Server error while fetching your freelancer profile',
      error: error.message
    });
  }
});

export default router;
