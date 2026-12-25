const mongoose = require('mongoose');

const topicSchema = new mongoose.Schema({
  title: { type: String, required: true },
  status: {
    type: String,
    enum: ['Not Started', 'In Progress', 'Mastered'],
    default: 'Not Started',
  },
  notes: { type: String, default: '' },
  codeSnippet: { type: String, default: '' },
  targetDate: { type: Date, default: null },
  revisionDate: { type: Date, default: null },
  resources: [{ title: String, url: String }],
});

const roadmapSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      default: 'Backend Development',
    },
    description: {
      type: String,
      default: '',
    },
    icon: {
      type: String,
      default: 'Code',
    },
    color: {
      type: String,
      default: '#3b82f6',
    },
    topics: [topicSchema],
    isCustom: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('LearningRoadmap', roadmapSchema);
