import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    // Connection options
    const options = {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
      family: 4 // Use IPv4, skip trying IPv6
    };

    const conn = await mongoose.connect(process.env.MONGODB_URI, options);

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    console.log(`📦 Database Name: ${conn.connection.name}`);

    // Handle connection events
    mongoose.connection.on('connected', () => {
      console.log('🔗 Mongoose connected to MongoDB');
    });

    mongoose.connection.on('error', (err) => {
      console.error('❌ Mongoose connection error:', err);
    });

    mongoose.connection.on('disconnected', () => {
      console.log('🔌 Mongoose disconnected');
    });

    // Handle app termination
    process.on('SIGINT', async () => {
      await mongoose.connection.close();
      console.log('🛑 MongoDB connection closed through app termination');
      process.exit(0);
    });

    return conn;
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    
    // Provide helpful error messages
    if (error.message.includes('ECONNREFUSED')) {
      console.log('\n🔧 MongoDB Connection Troubleshooting:');
      console.log('   1. Make sure MongoDB is installed and running');
      console.log('   2. Check if MongoDB service is started');
      console.log('   3. Verify the connection string in .env file');
      console.log('   4. For local MongoDB: mongodb://localhost:27017/sbworks');
      console.log('   5. For MongoDB Atlas: use your cluster connection string\n');
    }
    
    throw error;
  }
};

// Database health check
export const checkDatabaseHealth = async () => {
  try {
    const adminDb = mongoose.connection.db.admin();
    const result = await adminDb.ping();
    return { status: 'healthy', response: result };
  } catch (error) {
    return { status: 'unhealthy', error: error.message };
  }
};

// Initialize database indexes
export const initializeIndexes = async () => {
  try {
    console.log('📊 Creating database indexes...');
    
    // Create indexes for better performance
    const db = mongoose.connection.db;
    
    // Users collection indexes
    await db.collection('users').createIndex({ email: 1 }, { unique: true });
    await db.collection('users').createIndex({ username: 1 }, { unique: true });
    await db.collection('users').createIndex({ userType: 1 });
    
    // Projects collection indexes
    await db.collection('projects').createIndex({ client: 1 });
    await db.collection('projects').createIndex({ status: 1 });
    await db.collection('projects').createIndex({ category: 1 });
    await db.collection('projects').createIndex({ skills: 1 });
    await db.collection('projects').createIndex({ createdAt: -1 });
    
    // Applications collection indexes
    await db.collection('applications').createIndex({ project: 1 });
    await db.collection('applications').createIndex({ freelancer: 1 });
    await db.collection('applications').createIndex({ status: 1 });
    
    // Chats collection indexes
    await db.collection('chats').createIndex({ participants: 1 });
    await db.collection('chats').createIndex({ project: 1 });
    await db.collection('chats').createIndex({ 'messages.timestamp': -1 });
    
    // FreelancerProfiles collection indexes
    await db.collection('freelancerprofiles').createIndex({ user: 1 }, { unique: true });
    await db.collection('freelancerprofiles').createIndex({ skills: 1 });
    await db.collection('freelancerprofiles').createIndex({ hourlyRate: 1 });
    await db.collection('freelancerprofiles').createIndex({ rating: -1 });
    
    console.log('✅ Database indexes created successfully');
  } catch (error) {
    console.error('❌ Error creating indexes:', error.message);
  }
};

export default connectDB;
