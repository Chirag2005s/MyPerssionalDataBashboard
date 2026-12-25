const mongoose = require('mongoose');

const milestoneSchema = new mongoose.Schema({
  title: { type: String, required: true },
  dueDate: { type: Date },
  completed: { type: Boolean, default: false },
});

const bugSchema = new mongoose.Schema({
  title: { type: String, required: true },
  severity: { type: String, enum: ['Low', 'Medium', 'High', 'Critical'], default: 'Medium' },
  status: { type: String, enum: ['Open', 'In Progress', 'Resolved'], default: 'Open' },
  createdAt: { type: Date, default: Date.now },
});

const backlogSchema = new mongoose.Schema({
  title: { type: String, required: true },
  priority: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
  status: { type: String, enum: ['Planned', 'In Progress', 'Completed'], default: 'Planned' },
});

const releaseNoteSchema = new mongoose.Schema({
  version: { type: String, required: true },
  date: { type: Date, default: Date.now },
  notes: { type: String, required: true },
});

const checklistItemSchema = new mongoose.Schema({
  item: { type: String, required: true },
  completed: { type: Boolean, default: false },
});

const projectSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Project name is required'],
      trim: true,
    },
    description: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['Planning', 'In Progress', 'On Hold', 'Completed'],
      default: 'In Progress',
    },
    techStack: [{ type: String, trim: true }],
    repoUrl: {
      type: String,
      default: '',
    },
    liveUrl: {
      type: String,
      default: '',
    },
    deadline: {
      type: Date,
      default: null,
    },
    color: {
      type: String,
      default: '#6366f1',
    },
    milestones: [milestoneSchema],
    bugs: [bugSchema],
    backlog: [backlogSchema],
    releaseNotes: [releaseNoteSchema],
    checklist: [checklistItemSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Project', projectSchema);
