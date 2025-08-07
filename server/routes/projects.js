import express from 'express';
import { auth, authorize } from '../middleware/auth.js';
import Project from '../models/Project.js';
import Application from '../models/Application.js';

const router = express.Router();

// @route   GET /api/projects
// @desc    Get all projects with filters
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { 
      category, 
      skills, 
      minBudget, 
      maxBudget, 
      status = 'open',
      page = 1, 
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const query = { status };

    // Filter by category
    if (category && category !== 'all') {
      query.category = category;
    }

    // Filter by skills
    if (skills) {
      const skillsArray = skills.split(',').map(skill => skill.trim());
      query.skills = { $in: skillsArray };
    }

    // Filter by budget range
    if (minBudget || maxBudget) {
      query.budget = {};
      if (minBudget) query.budget.$gte = parseFloat(minBudget);
      if (maxBudget) query.budget.$lte = parseFloat(maxBudget);
    }

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const projects = await Project.find(query)
      .populate('client', 'username rating completedProjects')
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
    console.error('Get projects error:', error);
    res.status(500).json({
      message: 'Server error while fetching projects',
      error: error.message
    });
  }
});

// @route   POST /api/projects
// @desc    Create a new project
// @access  Private (Clients only)
router.post('/', auth, authorize('client'), async (req, res) => {
  try {
    const { title, description, budget, deadline, skills, category } = req.body;

    // Process skills
    const skillsArray = Array.isArray(skills) 
      ? skills 
      : skills.split(',').map(skill => skill.trim());

    const project = await Project.create({
      title,
      description,
      budget,
      deadline,
      skills: skillsArray,
      category,
      client: req.user._id
    });

    const populatedProject = await Project.findById(project._id)
      .populate('client', 'username rating completedProjects');

    res.status(201).json({
      success: true,
      message: 'Project created successfully',
      project: populatedProject
    });
  } catch (error) {
    console.error('Create project error:', error);
    res.status(500).json({
      message: 'Server error while creating project',
      error: error.message
    });
  }
});

// @route   GET /api/projects/:id
// @desc    Get single project
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('client', 'username rating completedProjects')
      .populate('freelancer', 'username rating completedProjects');

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    res.json({
      success: true,
      project
    });
  } catch (error) {
    console.error('Get project error:', error);
    res.status(500).json({
      message: 'Server error while fetching project',
      error: error.message
    });
  }
});

// @route   PUT /api/projects/:id
// @desc    Update project
// @access  Private (Project owner only)
router.put('/:id', auth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Check if user is the project owner
    if (project.client.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this project' });
    }

    // Don't allow updates if project is not open
    if (project.status !== 'open') {
      return res.status(400).json({ 
        message: 'Cannot update project that is not in open status' 
      });
    }

    const { title, description, budget, deadline, skills, category } = req.body;
    const updateData = {};

    if (title) updateData.title = title;
    if (description) updateData.description = description;
    if (budget) updateData.budget = budget;
    if (deadline) updateData.deadline = deadline;
    if (category) updateData.category = category;
    if (skills) {
      updateData.skills = Array.isArray(skills) 
        ? skills 
        : skills.split(',').map(skill => skill.trim());
    }

    const updatedProject = await Project.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate('client', 'username rating completedProjects');

    res.json({
      success: true,
      message: 'Project updated successfully',
      project: updatedProject
    });
  } catch (error) {
    console.error('Update project error:', error);
    res.status(500).json({
      message: 'Server error while updating project',
      error: error.message
    });
  }
});

// @route   DELETE /api/projects/:id
// @desc    Delete project
// @access  Private (Project owner only)
router.delete('/:id', auth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Check if user is the project owner
    if (project.client.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this project' });
    }

    // Don't allow deletion if project has a freelancer assigned
    if (project.freelancer) {
      return res.status(400).json({ 
        message: 'Cannot delete project with assigned freelancer' 
      });
    }

    await Project.findByIdAndDelete(req.params.id);
    await Application.deleteMany({ project: req.params.id });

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

// @route   GET /api/projects/user/my-projects
// @desc    Get user's projects (client's posted projects or freelancer's assigned projects)
// @access  Private
router.get('/user/my-projects', auth, async (req, res) => {
  try {
    let query = {};
    
    if (req.user.userType === 'client') {
      query.client = req.user._id;
    } else if (req.user.userType === 'freelancer') {
      query.freelancer = req.user._id;
    }

    const projects = await Project.find(query)
      .populate('client', 'username rating')
      .populate('freelancer', 'username rating')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      projects
    });
  } catch (error) {
    console.error('Get my projects error:', error);
    res.status(500).json({
      message: 'Server error while fetching your projects',
      error: error.message
    });
  }
});

export default router;
