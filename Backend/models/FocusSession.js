const mongoose = require('mongoose');

const focusSessionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    taskId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Task',
      default: null,
    },
    taskTitle: {
      type: String,
      default: 'Deep Work Session',
    },
    durationMinutes: {
      type: Number,
      required: true,
      default: 25,
    },
    sessionType: {
      type: String,
      enum: ['pomodoro', 'short_break', 'long_break', 'deep_work', 'custom'],
      default: 'pomodoro',
    },
    completed: {
      type: Boolean,
      default: true,
    },
    date: {
      type: String, // "YYYY-MM-DD"
      required: true,
      index: true,
    },
  },
  { timestamps: true }
);

focusSessionSchema.index({ userId: 1, date: 1 });

module.exports = mongoose.model('FocusSession', focusSessionSchema);
