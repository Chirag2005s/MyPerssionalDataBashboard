const mongoose = require('mongoose');

const subtaskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  completed: { type: Boolean, default: false },
});

const taskSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      default: null,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
    },
    description: {
      type: String,
      default: '',
    },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Urgent'],
      default: 'Medium',
      index: true,
    },
    status: {
      type: String,
      enum: ['Backlog', 'Todo', 'In Progress', 'Review', 'Done'],
      default: 'Todo',
      index: true,
    },
    category: {
      type: String,
      enum: ['Backend', 'Frontend', 'Setup', 'Database', 'DevOps', 'Testing', 'Learning', 'Other'],
      default: 'Backend',
    },
    tags: [{ type: String, trim: true }],
    dueDate: {
      type: Date,
      default: null,
      index: true,
    },
    reminderTime: {
      type: String,
      default: null,
    },
    estimatedMinutes: {
      type: Number,
      default: 30,
    },
    actualMinutes: {
      type: Number,
      default: 0,
    },
    subtasks: [subtaskSchema],
    isRecurring: {
      type: Boolean,
      default: false,
    },
    recurringPattern: {
      type: String,
      enum: ['daily', 'weekly', 'none'],
      default: 'none',
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

taskSchema.index({ userId: 1, status: 1 });
taskSchema.index({ userId: 1, dueDate: 1 });
taskSchema.index(
  { completedAt: 1 },
  {
    expireAfterSeconds: 5 * 60 * 60, // Auto-delete Done tasks after 5 hours
    partialFilterExpression: { status: 'Done', completedAt: { $type: 'date' } },
  }
);

module.exports = mongoose.model('Task', taskSchema);
