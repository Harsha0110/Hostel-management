import express from 'express';
import { protect, admin } from '../middleware/auth.js';
import User from '../models/User.js';
import Menu from '../models/Menu.js';
import Admin from '../models/Admin.js';
import Notice from '../models/Notice.js';
import Complaint from '../models/Complaint.js';

const router = express.Router();

// Admin registration (no auth required for first admin)
router.post('/register', async (req, res) => {
  try {
    const { email, password } = req.body;

    const adminCount = await Admin.countDocuments();
    if (adminCount > 0) {
      return res.status(403).json({ 
        message: 'Admin already exists. Only one admin is allowed.' 
      });
    }

    // Create admin - password will be hashed by the pre-save middleware
    const admin = await Admin.create({
      email,
      password,
      role: 'admin'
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

// Protect and require admin role for all routes after this point
router.use(protect);
router.use(admin);

// Create a new user (admin only)
router.post('/users', async (req, res) => {
  try {
    const { name, email, password, roomNumber, roomType } = req.body;

    // Check if user with this email already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    // Create new user
    const user = await User.create({
      name,
      email,
      password, // Password will be hashed by the pre-save middleware
      roomNumber,
      roomType,
      role: 'user'
    });

    res.status(201).json({
      message: 'User created successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        roomNumber: user.roomNumber,
        roomType: user.roomType,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Error creating user:', error);
    res.status(500).json({ message: 'Error creating user. Please try again.' });
  }
});

// Get all users
router.get('/users', async (req, res) => {
  try {
    const users = await User.find({ role: 'user' })
      .select('-password')
      .populate('rentPayments');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Add rent payment for a user
router.post('/users/:id/payments', async (req, res) => {
  try {
    const { month, year, amount } = req.body;
    
    // Validate required fields
    if (!month || !year || !amount) {
      return res.status(400).json({ 
        message: 'Please provide month, year, and amount' 
      });
    }

    // Validate amount is a positive number
    if (isNaN(amount) || amount <= 0) {
      return res.status(400).json({ 
        message: 'Amount must be a positive number' 
      });
    }

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check if payment for this month and year already exists
    const existingPayment = user.rentPayments.find(
      payment => payment.month === month && payment.year === parseInt(year)
    );

    if (existingPayment) {
      return res.status(400).json({ 
        message: `Payment for ${month} ${year} already exists` 
      });
    }

    // Add new payment
    user.rentPayments.push({
      month,
      year: parseInt(year),
      amount: parseFloat(amount),
      paidOn: new Date()
    });

    await user.save();
    res.status(201).json(user.rentPayments);
  } catch (error) {
    console.error('Error adding payment:', error);
    res.status(500).json({ 
      message: 'Error adding payment', 
      error: error.message 
    });
  }
});

// Create menu
router.post('/menu', async (req, res) => {
  try {
    const { date, meals } = req.body;
    const menu = await Menu.create({
      date,
      meals,
      createdBy: req.user._id,
    });
    res.status(201).json(menu);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get menu for a specific date
router.get('/menu/:date', async (req, res) => {
  try {
    const date = new Date(req.params.date);
    const menu = await Menu.findOne({
      date: {
        $gte: new Date(date.setHours(0, 0, 0)),
        $lt: new Date(date.setHours(23, 59, 59)),
      },
    });
    
    if (!menu) {
      return res.status(404).json({ message: 'Menu not found for this date' });
    }
    
    res.json(menu);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all menus
router.get('/menu', async (req, res) => {
  try {
    const menus = await Menu.find().sort({ date: 1 });
    res.json(menus);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Update user details
router.put('/users/:id', async (req, res) => {
  try {
    const { name, email, roomNumber, roomType, joiningDate } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Update user fields
    user.name = name || user.name;
    user.email = email || user.email;
    user.roomNumber = roomNumber || user.roomNumber;
    user.roomType = roomType || user.roomType;
    user.joiningDate = joiningDate || user.joiningDate;

    const updatedUser = await user.save();
    
    // Return user without password
    const userResponse = updatedUser.toObject();
    delete userResponse.password;
    
    res.json(userResponse);
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({ message: 'Error updating user' });
  }
});

// Delete user
router.delete('/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    await User.deleteOne({ _id: req.params.id });
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({ message: 'Error deleting user' });
  }
});

// Create notice
router.post('/notices', async (req, res) => {
  try {
    const { title, content, priority } = req.body;
    
    if (!title || !content) {
      return res.status(400).json({ message: 'Title and content are required' });
    }

    const notice = await Notice.create({
      title,
      content,
      priority: priority || 'medium',
      createdBy: req.user._id,
    });

    // Populate the createdBy field with user data
    const populatedNotice = await Notice.findById(notice._id)
      .populate('createdBy', 'name email');

    res.status(201).json(populatedNotice);
  } catch (error) {
    console.error('Error creating notice:', error);
    res.status(500).json({ message: 'Error creating notice' });
  }
});

// Get all notices
router.get('/notices', async (req, res) => {
  try {
    const notices = await Notice.find()
      .sort({ createdAt: -1 })
      .populate('createdBy', 'name');
    res.json(notices);
  } catch (error) {
    console.error('Error fetching notices:', error);
    res.status(500).json({ message: 'Error fetching notices' });
  }
});

// Update notice
router.put('/notices/:id', async (req, res) => {
  try {
    const { title, content, priority, active } = req.body;
    const notice = await Notice.findByIdAndUpdate(
      req.params.id,
      { title, content, priority, active },
      { new: true }
    );
    
    if (!notice) {
      return res.status(404).json({ message: 'Notice not found' });
    }
    
    res.json(notice);
  } catch (error) {
    console.error('Error updating notice:', error);
    res.status(500).json({ message: 'Error updating notice' });
  }
});

// Delete notice
router.delete('/notices/:id', async (req, res) => {
  try {
    const notice = await Notice.findByIdAndDelete(req.params.id);
    
    if (!notice) {
      return res.status(404).json({ message: 'Notice not found' });
    }
    
    res.json({ message: 'Notice deleted successfully' });
  } catch (error) {
    console.error('Error deleting notice:', error);
    res.status(500).json({ message: 'Error deleting notice' });
  }
});

// Get all complaints
router.get('/complaints', async (req, res) => {
  try {
    const complaints = await Complaint.find()
      .sort({ createdAt: -1 })
      .populate('submittedBy', 'name roomNumber');
    res.json(complaints);
  } catch (error) {
    console.error('Error fetching complaints:', error);
    res.status(500).json({ message: 'Error fetching complaints' });
  }
});

// Update complaint status
router.put('/complaints/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    complaint.status = status;
    if (status === 'resolved') {
      complaint.resolvedAt = new Date();
    }

    await complaint.save();
    res.json(complaint);
  } catch (error) {
    console.error('Error updating complaint status:', error);
    res.status(500).json({ message: 'Error updating complaint status' });
  }
});

// Add admin response to complaint
router.put('/complaints/:id/respond', async (req, res) => {
  try {
    const { response } = req.body;
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    complaint.adminResponse = response;
    await complaint.save();
    res.json(complaint);
  } catch (error) {
    console.error('Error adding response to complaint:', error);
    res.status(500).json({ message: 'Error adding response to complaint' });
  }
});

export default router;