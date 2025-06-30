import mongoose from 'mongoose';

const menuSchema = new mongoose.Schema({
  date: {
    type: Date,
    required: true,
  },
  meals: {
    breakfast: {
      type: String,
      required: true,
    },
    lunch: {
      type: String,
      required: true,
    },
    dinner: {
      type: String,
      required: true,
    },
    snacks: {
      type: String,
    }
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  }
}, {
  timestamps: true,
});

// Index to ensure unique menu per date
menuSchema.index({ date: 1 }, { unique: true });

const Menu = mongoose.model('Menu', menuSchema);
export default Menu; 