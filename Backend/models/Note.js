const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Note title is required'],
      trim: true,
    },
    content: {
      type: String,
      default: '',
    },
    category: {
      type: String,
      enum: ['Architecture', 'Backend', 'Database', 'Security', 'Frontend', 'Snippet', 'Tips', 'General'],
      default: 'Backend',
    },
    tags: [{ type: String, trim: true }],
    isPinned: {
      type: Boolean,
      default: false,
    },
    color: {
      type: String,
      default: 'default',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Note', noteSchema);
