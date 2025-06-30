import express from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Admin from '../models/Admin.js';

const router = express.Router();

// Admin registration route
router.post('/admin/register', async (req, res) => {
  try {
    const { email, password } = req.body;
    console.log('Admin registration attempt:', { email }); // Debug log

    // Check if admin exists
    const adminCount = await Admin.countDocuments();
    if (adminCount > 0) {
      return res.status(403).json({ message: 'Admin already exists' });
    }

    // Create admin - password will be hashed by the pre-save middleware
    const admin = await Admin.create({
      email,
      password,
      role: 'admin'
    });

    // Log the created admin details (excluding sensitive data)
    console.log('Admin created:', {
      id: admin._id,
      email: admin.email,
      role: admin.role
    });

    res.status(201).json({
      message: 'Admin registered successfully',
      admin: {
        id: admin._id,
        email: admin.email,
        role: admin.role
      }
    });
  } catch (error) {
    console.error('Admin registration error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Login route
router.post('/login', async (req, res) => {
  try {
    const { email, password, role } = req.body;
    console.log('Login attempt:', { email, role });

    let user;
    if (role === 'admin') {
      user = await Admin.findOne({ email });
      console.log('Found admin:', user ? user.email : 'not found');
    } else {
      user = await User.findOne({ email });
    }

    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Use the model's comparePassword method
    const isMatch = await user.comparePassword(password);
    console.log('Password match result:', isMatch);

    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Create token with role information
    const token = jwt.sign(
      { 
        userId: user._id, 
        role: user.role || role // Ensure role is included
      },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '24h' }
    );

    // Log successful login
    console.log('Login successful:', { userId: user._id, role: user.role || role });

    res.json({
      token,
      user: {
        id: user._id,
        email: user.email,
        role: user.role || role,
        ...(role === 'user' && {
          name: user.name,
          roomNumber: user.roomNumber,
          roomType: user.roomType,
          joiningDate: user.joiningDate
        })
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;