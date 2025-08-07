# Freelancer Platform

A full-stack freelancing platform built with React.js frontend and Node.js backend, similar to Upwork or Freelancer.com.

## Features

### For Clients
- Post projects with detailed requirements
- Browse and hire freelancers
- Manage project applications
- Real-time messaging with freelancers
- Project management dashboard

### For Freelancers
- Browse available projects
- Submit project proposals
- Manage applications and projects
- Profile management with portfolio
- Real-time messaging with clients

### For Admins
- User management
- Project oversight
- Platform analytics
- Content moderation

## Tech Stack

### Frontend
- **React.js** - UI framework
- **React Router** - Client-side routing
- **React Bootstrap** - UI components
- **Axios** - HTTP client
- **React Icons** - Icon library

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication
- **Bcrypt** - Password hashing
- **Multer** - File uploads

## Project Structure

```
freelancer-platform/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── context/       # React context for state management
│   │   ├── utils/         # Utility functions and API calls
│   │   └── styles/        # CSS styles
│   └── package.json
├── server/                # Node.js backend
│   ├── routes/           # API routes
│   ├── models/           # Database models
│   ├── middleware/       # Custom middleware
│   ├── config/           # Configuration files
│   └── package.json
└── README.md
```

## Getting Started

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local installation or MongoDB Atlas)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd freelancer-platform
   ```

2. **Install dependencies**
   
   **Option 1: Use the install script (Windows)**
   ```bash
   ./install.bat
   ```
   
   **Option 2: Manual installation**
   ```bash
   # Install backend dependencies
   cd server
   npm install
   
   # Install frontend dependencies
   cd ../client
   npm install
   ```

3. **Environment Setup**
   
   Create a `.env` file in the `server` directory:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/freelancer-platform
   JWT_SECRET=your-super-secret-jwt-key
   NODE_ENV=development
   ```

4. **Database Setup**
   
   Make sure MongoDB is running, then seed the database:
   ```bash
   cd server
   npm run seed
   ```

### Running the Application

**Option 1: Use the start script (Windows)**
```bash
./start-app.bat
```

**Option 2: Manual start**

1. **Start the backend server**
   ```bash
   cd server
   npm start
   # Server runs on http://localhost:5000
   ```

2. **Start the frontend development server** (in a new terminal)
   ```bash
   cd client
   npm start
   # Client runs on http://localhost:3000
   ```

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile

### Projects
- `GET /api/projects` - Get all projects
- `POST /api/projects` - Create new project
- `GET /api/projects/:id` - Get project by ID
- `PUT /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Delete project

### Applications
- `GET /api/applications` - Get applications
- `POST /api/applications` - Submit application
- `PUT /api/applications/:id` - Update application status

### Users
- `GET /api/users` - Get users (admin only)
- `GET /api/freelancer/search` - Search freelancers
- `GET /api/freelancer/profile/:id` - Get freelancer profile

## User Roles

- **Client**: Can post projects, hire freelancers, manage projects
- **Freelancer**: Can browse projects, submit proposals, manage applications
- **Admin**: Full platform management capabilities

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Contact

For questions or support, please contact [your-email@example.com]

## Deployment

### Frontend (Netlify/Vercel)
1. Build the React app: `cd client && npm run build`
2. Deploy the `build` folder to your hosting service

### Backend (Heroku/Railway/DigitalOcean)
1. Set environment variables
2. Deploy the `server` directory
3. Ensure MongoDB connection is configured

## Known Issues

- Backend server needs to be running for full functionality
- Some API endpoints may return mock data during development
- File upload feature requires additional configuration

## Future Enhancements

- [ ] Payment integration (Stripe/PayPal)
- [ ] Real-time notifications
- [ ] Advanced search and filtering
- [ ] Video calling integration
- [ ] Mobile app development
- [ ] Email notifications
- [ ] Advanced analytics dashboard
