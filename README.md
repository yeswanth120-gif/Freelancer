# SB Works - Freelancing Platform

## 🌟 FreelanceFinder: Discovering Opportunities, Unlocking Potential

Welcome to SB Works, a revolutionary freelancing platform that transforms the way clients connect with skilled freelancers. Our intuitive interface provides clients with the opportunity to post diverse projects, ranging from creative endeavours to technical tasks, while freelancers can seamlessly bid on these projects based on their expertise and capabilities.

## ✨ Features

### For Clients
- Post diverse projects with detailed descriptions
- Review freelancer profiles and portfolios
- Communicate with freelancers through integrated chat
- Track project progress and manage collaborations
- Rate and review completed work

### For Freelancers
- Browse and filter available projects
- Submit competitive proposals with custom bids
- Showcase skills and build portfolio
- Real-time communication with clients
- Secure project submission system

### For Admins
- Monitor platform integrity and security
- Manage user accounts and disputes
- Oversee project transactions
- Maintain platform policies and guidelines

## 🛠 Technical Architecture

### Frontend (Client)
- **React.js** - Modern JavaScript library for building user interfaces
- **Bootstrap & Material UI** - Responsive design and UI components
- **Axios** - HTTP client for API communication
- **Socket.io-client** - Real-time communication
- **React Router** - Client-side routing

### Backend (Server)
- **Express.js** - Web application framework for Node.js
- **Node.js** - JavaScript runtime environment
- **MongoDB** - NoSQL database for data storage
- **Mongoose** - MongoDB object modeling
- **Socket.io** - Real-time bidirectional communication
- **JWT** - JSON Web Tokens for authentication
- **Bcrypt** - Password hashing

## 📋 Prerequisites

Before setting up the project, ensure you have the following installed:

1. **Node.js and npm** (v14.x or higher)
   - Download: https://nodejs.org/en/download/
   - Installation guide: https://nodejs.org/en/download/package-manager/

2. **MongoDB** (v4.x or higher)
   - Download: https://www.mongodb.com/try/download/community
   - Installation guide: https://docs.mongodb.com/manual/installation/

3. **Git** (for version control)
   - Download: https://git-scm.com/downloads

4. **Code Editor** (recommended: Visual Studio Code)
   - Download: https://code.visualstudio.com/download

## 🚀 Installation & Setup

### 1. Clone or Download the Project
```bash
# If using Git
git clone <repository-url>
cd freelancer-app-MERN

# Or download and extract the project folder
```

### 2. Install Dependencies

#### Client Dependencies
```bash
cd client
npm install
```

#### Server Dependencies
```bash
cd ../server
npm install
```

### 3. Environment Configuration

Create a `.env` file in the server directory with the following variables:

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/sbworks
JWT_SECRET=your_jwt_secret_key_here_make_it_strong_and_secure
JWT_EXPIRE=30d

# Email configuration (optional)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
```

### 4. Start MongoDB

Ensure MongoDB is running on your system:
```bash
# Windows
mongod

# macOS/Linux
sudo systemctl start mongod
```

### 5. Start the Application

#### Start the Server (Backend)
```bash
cd server
npm run dev
# or
npm start
```

#### Start the Client (Frontend)
```bash
cd client
npm start
```

The application will be accessible at:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000

## 📁 Project Structure

```
freelancer-app-MERN/
├── client/                 # React.js frontend
│   ├── public/            # Static files
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── pages/         # Application pages
│   │   ├── context/       # React Context for state management
│   │   ├── styles/        # CSS and styling files
│   │   └── images/        # Image assets
│   └── package.json       # Client dependencies
├── server/                # Express.js backend
│   ├── models/           # MongoDB/Mongoose models
│   ├── routes/           # API route handlers
│   ├── middleware/       # Custom middleware
│   ├── controllers/      # Business logic controllers
│   └── package.json      # Server dependencies
└── README.md             # This file
```

## 🔧 Available Scripts

### Client Scripts
- `npm start` - Start development server
- `npm run build` - Build for production
- `npm test` - Run tests
- `npm run eject` - Eject from Create React App

### Server Scripts
- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `npm test` - Run tests

## 🌐 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Users
- `GET /api/users/freelancers` - Get all freelancers
- `GET /api/users/profile/:id` - Get user profile
- `PUT /api/users/profile` - Update user profile

### Projects
- `GET /api/projects` - Get all projects
- `POST /api/projects` - Create new project
- `GET /api/projects/:id` - Get single project
- `PUT /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Delete project

### Applications
- `POST /api/applications` - Submit application
- `GET /api/applications/project/:projectId` - Get project applications
- `PUT /api/applications/:id/accept` - Accept application
- `PUT /api/applications/:id/reject` - Reject application

## 👥 User Roles & Responsibilities

### Freelancer Responsibilities
- Submit high-quality work that meets client requirements
- Communicate effectively with clients
- Manage time to meet project deadlines
- Maintain professionalism in all interactions
- Ensure work accuracy and quality

### Client Responsibilities
- Provide clear and comprehensive project descriptions
- Respond promptly to freelancer inquiries
- Fulfill payment obligations upon project completion
- Provide constructive feedback and evaluations

### Admin Responsibilities
- Monitor data integrity and platform security
- Enforce platform policies and guidelines
- Resolve conflicts and disputes impartially
- Provide user support and guidance
- Maintain and improve platform functionality

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Input validation and sanitization
- CORS protection
- Rate limiting (can be implemented)
- Secure file upload handling

## 🚀 Deployment

### Environment Variables for Production
Ensure to set appropriate environment variables for production:
- Use a strong JWT secret
- Configure production MongoDB URI
- Set up email service credentials
- Configure file upload limits

### Recommended Deployment Platforms
- **Frontend**: Netlify, Vercel, or AWS S3
- **Backend**: Heroku, AWS EC2, or DigitalOcean
- **Database**: MongoDB Atlas (cloud)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the ISC License.

## 🆘 Support

If you encounter any issues or have questions:

1. Check the console for error messages
2. Ensure all dependencies are installed correctly
3. Verify MongoDB is running
4. Check that environment variables are set correctly
5. Review the API documentation for correct endpoint usage

## 🔮 Future Enhancements

- Real-time notifications
- Advanced search and filtering
- Payment gateway integration
- Mobile application
- Advanced analytics dashboard
- Multi-language support
- File sharing and version control
- Video conferencing integration

---

**Happy Freelancing with SB Works! 🎉**
