import express from 'express';
import { auth } from '../middleware/auth.js';
import Chat from '../models/Chat.js';
import Project from '../models/Project.js';

const router = express.Router();

// @route   GET /api/chat/project/:projectId
// @desc    Get chat for a specific project
// @access  Private (Project participants only)
router.get('/project/:projectId', auth, async (req, res) => {
  try {
    const { projectId } = req.params;

    // Check if user is part of the project
    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const isParticipant = project.client.toString() === req.user._id.toString() || 
                         (project.freelancer && project.freelancer.toString() === req.user._id.toString());

    if (!isParticipant) {
      return res.status(403).json({ message: 'Access denied. You are not part of this project.' });
    }

    let chat = await Chat.findOne({ project: projectId })
      .populate('participants', 'username profileImage')
      .populate('messages.sender', 'username profileImage');

    // Create chat if it doesn't exist
    if (!chat) {
      const participants = [project.client];
      if (project.freelancer) {
        participants.push(project.freelancer);
      }

      chat = await Chat.create({
        project: projectId,
        participants
      });

      chat = await Chat.findById(chat._id)
        .populate('participants', 'username profileImage')
        .populate('messages.sender', 'username profileImage');
    }

    res.json({
      success: true,
      chat
    });
  } catch (error) {
    console.error('Get chat error:', error);
    res.status(500).json({
      message: 'Server error while fetching chat',
      error: error.message
    });
  }
});

// @route   POST /api/chat/project/:projectId/message
// @desc    Send a message in project chat
// @access  Private (Project participants only)
router.post('/project/:projectId/message', auth, async (req, res) => {
  try {
    const { projectId } = req.params;
    const { message, messageType = 'text', fileUrl, fileName } = req.body;

    // Validate message content
    if (!message && !fileUrl) {
      return res.status(400).json({ message: 'Message content or file is required' });
    }

    // Check if user is part of the project
    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const isParticipant = project.client.toString() === req.user._id.toString() || 
                         (project.freelancer && project.freelancer.toString() === req.user._id.toString());

    if (!isParticipant) {
      return res.status(403).json({ message: 'Access denied. You are not part of this project.' });
    }

    // Find or create chat
    let chat = await Chat.findOne({ project: projectId });
    
    if (!chat) {
      const participants = [project.client];
      if (project.freelancer) {
        participants.push(project.freelancer);
      }

      chat = await Chat.create({
        project: projectId,
        participants
      });
    }

    // Add message to chat
    const newMessage = {
      sender: req.user._id,
      message: message || '',
      messageType,
      fileUrl,
      fileName,
      timestamp: new Date()
    };

    chat.messages.push(newMessage);
    await chat.save();

    // Populate the new message
    await chat.populate('messages.sender', 'username profileImage');
    
    const addedMessage = chat.messages[chat.messages.length - 1];

    res.status(201).json({
      success: true,
      message: 'Message sent successfully',
      newMessage: addedMessage
    });

    // Emit socket event for real-time updates (will be handled by socket.io)
    req.app.get('io').to(`project_${projectId}`).emit('new-message', {
      projectId,
      message: addedMessage
    });

  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({
      message: 'Server error while sending message',
      error: error.message
    });
  }
});

// @route   PUT /api/chat/project/:projectId/read
// @desc    Mark messages as read
// @access  Private (Project participants only)
router.put('/project/:projectId/read', auth, async (req, res) => {
  try {
    const { projectId } = req.params;

    // Check if user is part of the project
    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const isParticipant = project.client.toString() === req.user._id.toString() || 
                         (project.freelancer && project.freelancer.toString() === req.user._id.toString());

    if (!isParticipant) {
      return res.status(403).json({ message: 'Access denied. You are not part of this project.' });
    }

    // Mark all messages as read for this user
    const chat = await Chat.findOne({ project: projectId });
    if (!chat) {
      return res.status(404).json({ message: 'Chat not found' });
    }

    // Mark messages as read (in a real implementation, you'd track read status per user)
    chat.messages.forEach(msg => {
      if (msg.sender.toString() !== req.user._id.toString()) {
        msg.isRead = true;
      }
    });

    await chat.save();

    res.json({
      success: true,
      message: 'Messages marked as read'
    });
  } catch (error) {
    console.error('Mark messages read error:', error);
    res.status(500).json({
      message: 'Server error while marking messages as read',
      error: error.message
    });
  }
});

// @route   GET /api/chat/user/conversations
// @desc    Get all conversations for the current user
// @access  Private
router.get('/user/conversations', auth, async (req, res) => {
  try {
    const chats = await Chat.find({
      participants: req.user._id,
      isActive: true
    })
      .populate('project', 'title status')
      .populate('participants', 'username profileImage')
      .sort({ lastActivity: -1 });

    // Get unread message count for each chat
    const conversations = chats.map(chat => {
      const unreadCount = chat.messages.filter(msg => 
        msg.sender.toString() !== req.user._id.toString() && !msg.isRead
      ).length;

      const lastMessage = chat.messages.length > 0 ? 
        chat.messages[chat.messages.length - 1] : null;

      return {
        _id: chat._id,
        project: chat.project,
        participants: chat.participants,
        lastMessage,
        unreadCount,
        lastActivity: chat.lastActivity
      };
    });

    res.json({
      success: true,
      conversations
    });
  } catch (error) {
    console.error('Get conversations error:', error);
    res.status(500).json({
      message: 'Server error while fetching conversations',
      error: error.message
    });
  }
});

export default router;
