# Hostel Management System

A web application for managing hostel operations, built with the MERN stack (MongoDB, Express.js, React.js, Node.js).

## Features

### Admin Features
- Manage students (add, view)
- Create and manage daily menus
- Track rent payments
- View all students and their details

### Student Features
- View personal information
- Check daily menu
- View rent payment history
- Track room allocation details

## Prerequisites

- Node.js (v14 or higher)
- MongoDB
- npm or yarn

## Setup Instructions

1. Clone the repository
```bash
git clone <repository-url>
cd hostel-management
```

2. Install dependencies for both frontend and backend
```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

3. Create a `.env` file in the backend directory with the following content:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/hostel_management
JWT_SECRET=your-secret-key-change-this-in-production
```

4. Start MongoDB service on your machine

5. Run the application
```bash
# Start backend server (from backend directory)
npm run dev

# Start frontend development server (from frontend directory)
npm start
```

6. Access the application
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## Default Admin Credentials
```
Email: admin@hostel.com
Password: admin1234
```

## API Endpoints

### Authentication
- POST /api/auth/login - Login for both admin and students
- POST /api/auth/register - Register new students (admin only)

### Admin Routes
- GET /api/admin/users - Get all students
- POST /api/admin/users/:id/payments - Add rent payment for a student
- POST /api/admin/menu - Create daily menu
- GET /api/admin/menu - Get all menus

### Student Routes
- GET /api/user/profile - Get student profile
- GET /api/user/payments - Get payment history
- GET /api/user/menu/today - Get today's menu

## Technology Stack

- Frontend:
  - React.js with TypeScript
  - Material-UI for components
  - React Router for routing
  - Axios for API calls

- Backend:
  - Node.js with Express
  - MongoDB with Mongoose
  - JWT for authentication
  - bcrypt for password hashing

## Security Features

- Password hashing
- JWT authentication
- Protected routes
- Role-based access control

## Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Create a new Pull Request 