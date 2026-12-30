const mongoose = require('mongoose');

const scheduleEventSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Schedule title is required'],
      trim: true,
    },
    category: {
      type: String,
      enum: ['Meeting', 'College', 'Work', 'Coding', 'Project', 'Learning', 'Personal', 'Break'],
      default: 'Coding',
    },
    startTime: {
      type: String, // e.g. "09:00"
      required: true,
    },
    endTime: {
      type: String, // e.g. "10:00"
      required: true,
    },
    date: {
      type: String, // e.g. "2026-10-27"
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['scheduled', 'completed', 'skipped', 'rescheduled'],
      default: 'scheduled',
    },
    notes: {
      type: String,
      default: '',
    },
    meetingLink: {
      type: String,
      default: '',
      trim: true,
    },
    participants: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    isRecurring: {
      type: Boolean,
      default: false,
    },
    linkedTaskId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Task',
      default: null,
    },
  },
  { timestamps: true }
);

scheduleEventSchema.index({ userId: 1, date: 1, startTime: 1 });
scheduleEventSchema.index({ participants: 1, date: 1 });

module.exports = mongoose.model('ScheduleEvent', scheduleEventSchema);
