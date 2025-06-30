import express from 'express';
import { protect } from '../middleware/auth.js';
import User from '../models/User.js';
import Menu from '../models/Menu.js';
import Notice from '../models/Notice.js';
import Complaint from '../models/Complaint.js';

const router = express.Router();

// Protect all user routes
router.use(protect);

// Get user profile
router.get('/profile', async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select('-password')
      .lean();  // Convert to plain JavaScript object
    
    res.json({
      ...user,
      joiningDate: user.joiningDate
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user's rent payment history
router.get('/payments', async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('rentPayments');
    res.json(user.rentPayments);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get today's menu
router.get('/menu/today', async (req, res) => {
  try {
    const today = new Date();
    const menu = await Menu.findOne({
      date: {
        $gte: new Date(today.setHours(0, 0, 0)),
        $lt: new Date(today.setHours(23, 59, 59)),
      },
    });

    if (!menu) {
      return res.status(404).json({ message: 'Menu not found for today' });
    }

    res.json(menu);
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

// Get active notices
router.get('/notices', async (req, res) => {
  try {
    const notices = await Notice.find({ active: true })
      .sort({ createdAt: -1 })
      .populate('createdBy', 'name');
    res.json(notices);
  } catch (error) {
    console.error('Error fetching notices:', error);
    res.status(500).json({ message: 'Error fetching notices' });
  }
});

// Get user's complaints
router.get('/complaints', async (req, res) => {
  try {
    const complaints = await Complaint.find({ submittedBy: req.user._id })
      .sort({ createdAt: -1 });
    res.json(complaints);
  } catch (error) {
    console.error('Error fetching complaints:', error);
    res.status(500).json({ message: 'Error fetching complaints' });
  }
});

// Submit a new complaint
router.post('/complaints', async (req, res) => {
  try {
    const { title, description, category } = req.body;
    
    if (!title || !description || !category) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const complaint = await Complaint.create({
      title,
      description,
      category,
      submittedBy: req.user._id,
    });

    res.status(201).json(complaint);
  } catch (error) {
    console.error('Error creating complaint:', error);
    res.status(500).json({ message: 'Error creating complaint' });
  }
});

// Delete a resolved complaint
router.delete('/complaints/:id', async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    // Check if the complaint belongs to the requesting user
    if (complaint.submittedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this complaint' });
    }

    // Check if the complaint is resolved
    if (complaint.status !== 'resolved') {
      return res.status(400).json({ message: 'Only resolved complaints can be deleted' });
    }

    await complaint.deleteOne();
    res.json({ message: 'Complaint deleted successfully' });
  } catch (error) {
    console.error('Error deleting complaint:', error);
    res.status(500).json({ message: 'Error deleting complaint' });
  }
});

export default router; 