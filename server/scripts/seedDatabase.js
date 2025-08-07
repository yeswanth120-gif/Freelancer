import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import dotenv from 'dotenv';
import connectDB from '../config/database.js';

// Import models
import User from '../models/User.js';
import Project from '../models/Project.js';
import FreelancerProfile from '../models/FreelancerProfile.js';

dotenv.config();

const seedDatabase = async () => {
  try {
    console.log('🌱 Starting database seeding...');
    
    // Connect to database
    await connectDB();
    
    // Clear existing data (optional - be careful in production)
    console.log('🧹 Clearing existing data...');
    await User.deleteMany({});
    await Project.deleteMany({});
    await FreelancerProfile.deleteMany({});
    
    // Create admin user
    const adminUser = await User.create({
      username: 'admin',
      email: 'admin@sbworks.com',
      password: 'admin123',
      userType: 'admin',
      firstName: 'Admin',
      lastName: 'User',
      isVerified: true
    });
    
    // Create sample client
    const clientUser = await User.create({
      username: 'johnclient',
      email: 'john@example.com',
      password: 'password123',
      userType: 'client',
      firstName: 'John',
      lastName: 'Doe',
      isVerified: true
    });
    
    // Create sample freelancers
    const freelancer1 = await User.create({
      username: 'alice_dev',
      email: 'alice@example.com',
      password: 'password123',
      userType: 'freelancer',
      firstName: 'Alice',
      lastName: 'Johnson',
      isVerified: true
    });
    
    const freelancer2 = await User.create({
      username: 'bob_designer',
      email: 'bob@example.com',
      password: 'password123',
      userType: 'freelancer',
      firstName: 'Bob',
      lastName: 'Smith',
      isVerified: true
    });
    
    // Create freelancer profiles
    await FreelancerProfile.create({
      user: freelancer1._id,
      title: 'Full Stack Web Developer',
      overview: 'Experienced web developer with 5+ years in React, Node.js, and MongoDB',
      skills: ['JavaScript', 'React', 'Node.js', 'MongoDB', 'Express.js'],
      hourlyRate: 50,
      experience: 'Intermediate',
      portfolio: [
        {
          title: 'E-commerce Platform',
          description: 'Built a complete e-commerce solution using MERN stack',
          technologies: ['React', 'Node.js', 'MongoDB'],
          images: [],
          url: 'https://github.com/alice/ecommerce'
        }
      ],
      education: [
        {
          degree: 'Bachelor of Computer Science',
          institution: 'Tech University',
          year: 2018
        }
      ]
    });
    
    await FreelancerProfile.create({
      user: freelancer2._id,
      title: 'UI/UX Designer & Frontend Developer',
      overview: 'Creative designer with strong frontend development skills',
      skills: ['Photoshop', 'Figma', 'React', 'CSS', 'HTML'],
      hourlyRate: 45,
      experience: 'Intermediate',
      portfolio: [
        {
          title: 'Mobile App Design',
          description: 'Designed a complete mobile app interface',
          technologies: ['Figma', 'Adobe XD'],
          images: [],
          url: 'https://dribbble.com/bob'
        }
      ]
    });
    
    // Create sample projects
    await Project.create({
      title: 'E-commerce Website Development',
      description: 'Need a modern e-commerce website with payment integration',
      budget: 2000,
      deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
      skills: ['React', 'Node.js', 'MongoDB', 'Payment Integration'],
      category: 'Web Development',
      client: clientUser._id,
      status: 'open'
    });
    
    await Project.create({
      title: 'Mobile App UI Design',
      description: 'Looking for a creative designer for our mobile app interface',
      budget: 800,
      deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
      skills: ['UI Design', 'Figma', 'Mobile Design'],
      category: 'Graphic Design',
      client: clientUser._id,
      status: 'open'
    });
    
    await Project.create({
      title: 'API Development',
      description: 'Need REST API development for existing application',
      budget: 1200,
      deadline: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000), // 21 days from now
      skills: ['Node.js', 'Express.js', 'MongoDB', 'REST API'],
      category: 'Programming & Tech',
      client: clientUser._id,
      status: 'open'
    });
    
    console.log('✅ Database seeded successfully!');
    console.log('👤 Users created:');
    console.log('   - Admin: admin@sbworks.com (password: admin123)');
    console.log('   - Client: john@example.com (password: password123)');
    console.log('   - Freelancer: alice@example.com (password: password123)');
    console.log('   - Freelancer: bob@example.com (password: password123)');
    console.log('📁 Sample projects and profiles created');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding error:', error);
    process.exit(1);
  }
};

// Run seeder
seedDatabase();
