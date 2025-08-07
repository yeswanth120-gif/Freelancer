import express from 'express';
import { auth, authorize } from '../middleware/auth.js';
import Application from '../models/Application.js';
import Project from '../models/Project.js';
import User from '../models/User.js';

const router = express.Router();

// @route   POST /api/applications
// @desc    Submit application for a project
// @access  Private (Freelancers only)
router.post('/', auth, authorize('freelancer'), async (req, res) => {
  try {
    const { projectId, proposal, bidAmount, deliveryTime, message } = req.body;

    // Check if project exists and is open
    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (project.status !== 'open') {
      return res.status(400).json({ message: 'Project is not accepting applications' });
    }

    // Check if freelancer already applied
    const existingApplication = await Application.findOne({
      project: projectId,
      freelancer: req.user._id
    });

    if (existingApplication) {
      return res.status(400).json({ 
        message: 'You have already applied to this project' 
      });
    }

    // Create application
    const application = await Application.create({
      project: projectId,
      freelancer: req.user._id,
      proposal,
      bidAmount,
      deliveryTime,
      message
    });

    const populatedApplication = await Application.findById(application._id)
      .populate('freelancer', 'username rating completedProjects skills')
      .populate('project', 'title budget deadline');

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully',
      application: populatedApplication
    });
  } catch (error) {
    console.error('Submit application error:', error);
    res.status(500).json({
      message: 'Server error while submitting application',
      error: error.message
    });
  }
});

// @route   GET /api/applications/project/:projectId
// @desc    Get all applications for a project
// @access  Private (Project owner only)
router.get('/project/:projectId', auth, async (req, res) => {
  try {
    // Check if user owns the project
    const project = await Project.findById(req.params.projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (project.client.toString() !== req.user._id.toString()) {
      return res.status(403).json({ 
        message: 'Not authorized to view applications for this project' 
      });
    }

    const applications = await Application.find({ project: req.params.projectId })
      .populate('freelancer', 'username rating completedProjects skills bio')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      applications
    });
  } catch (error) {
    console.error('Get project applications error:', error);
    res.status(500).json({
      message: 'Server error while fetching applications',
      error: error.message
    });
  }
});

// @route   GET /api/applications/my-applications
// @desc    Get freelancer's applications
// @access  Private (Freelancers only)
router.get('/my-applications', auth, authorize('freelancer'), async (req, res) => {
  try {
    const applications = await Application.find({ freelancer: req.user._id })
      .populate('project', 'title budget deadline status client')
      .populate({
        path: 'project',
        populate: {
          path: 'client',
          select: 'username rating'
        }
      })
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      applications
    });
  } catch (error) {
    console.error('Get my applications error:', error);
    res.status(500).json({
      message: 'Server error while fetching your applications',
      error: error.message
    });
  }
});

// @route   PUT /api/applications/:id/accept
// @desc    Accept application and assign freelancer to project
// @access  Private (Project owner only)
router.put('/:id/accept', auth, async (req, res) => {
  try {
    const application = await Application.findById(req.params.id)
      .populate('project')
      .populate('freelancer');

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    // Check if user owns the project
    if (application.project.client.toString() !== req.user._id.toString()) {
      return res.status(403).json({ 
        message: 'Not authorized to accept this application' 
      });
    }

    // Check if project is still open
    if (application.project.status !== 'open') {
      return res.status(400).json({ 
        message: 'Project is no longer accepting applications' 
      });
    }

    // Update application status
    application.status = 'accepted';
    await application.save();

    // Update project with freelancer and status
    await Project.findByIdAndUpdate(application.project._id, {
      freelancer: application.freelancer._id,
      status: 'in-progress'
    });

    // Reject all other applications for this project
    await Application.updateMany(
      { 
        project: application.project._id, 
        _id: { $ne: application._id } 
      },
      { status: 'rejected' }
    );

    res.json({
      success: true,
      message: 'Application accepted successfully',
      application
    });
  } catch (error) {
    console.error('Accept application error:', error);
    res.status(500).json({
      message: 'Server error while accepting application',
      error: error.message
    });
  }
});

// @route   PUT /api/applications/:id/reject
// @desc    Reject application
// @access  Private (Project owner only)
router.put('/:id/reject', auth, async (req, res) => {
  try {
    const application = await Application.findById(req.params.id)
      .populate('project');

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    // Check if user owns the project
    if (application.project.client.toString() !== req.user._id.toString()) {
      return res.status(403).json({ 
        message: 'Not authorized to reject this application' 
      });
    }

    // Update application status
    application.status = 'rejected';
    await application.save();

    res.json({
      success: true,
      message: 'Application rejected',
      application
    });
  } catch (error) {
    console.error('Reject application error:', error);
    res.status(500).json({
      message: 'Server error while rejecting application',
      error: error.message
    });
  }
});

// @route   DELETE /api/applications/:id
// @desc    Delete/withdraw application
// @access  Private (Application owner only)
router.delete('/:id', auth, async (req, res) => {
  try {
    const application = await Application.findById(req.params.id);

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    // Check if user owns the application
    if (application.freelancer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ 
        message: 'Not authorized to delete this application' 
      });
    }

    // Don't allow deletion if application is accepted
    if (application.status === 'accepted') {
      return res.status(400).json({ 
        message: 'Cannot withdraw accepted application' 
      });
    }

    await Application.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Application withdrawn successfully'
    });
  } catch (error) {
    console.error('Delete application error:', error);
    res.status(500).json({
      message: 'Server error while deleting application',
      error: error.message
    });
  }
});

export default router;
