const ScheduleEvent = require('../models/ScheduleEvent');
const User = require('../models/User');
const Notification = require('../models/Notification');
const mongoose = require('mongoose');

// Helper to convert "HH:mm" to minutes from midnight
const timeToMinutes = (timeStr) => {
  if (!timeStr) return 0;
  const [h, m] = timeStr.split(':').map(Number);
  return h * 60 + m;
};

// Helper to detect overlaps in a list of events
const detectConflicts = (events) => {
  const conflicts = [];
  for (let i = 0; i < events.length; i++) {
    for (let j = i + 1; j < events.length; j++) {
      const e1Start = timeToMinutes(events[i].startTime);
      const e1End = timeToMinutes(events[i].endTime);
      const e2Start = timeToMinutes(events[j].startTime);
      const e2End = timeToMinutes(events[j].endTime);

      // Overlap condition: startA < endB && startB < endA
      if (e1Start < e2End && e2Start < e1End) {
        conflicts.push({
          event1: events[i]._id,
          event2: events[j]._id,
          message: `Conflict between "${events[i].title}" (${events[i].startTime}-${events[i].endTime}) and "${events[j].title}" (${events[j].startTime}-${events[j].endTime})`,
        });
      }
    }
  }
  return conflicts;
};

// @desc Get list of users available to share/invite to a meeting
// @route GET /api/schedule/users
exports.getShareableUsers = async (req, res, next) => {
  try {
    const users = await User.find({ _id: { $ne: req.user._id } })
      .select('name email role')
      .sort({ name: 1 });

    res.status(200).json({
      success: true,
      users,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get schedule events for a specific date or date range (own + invited meetings)
// @route GET /api/schedule
exports.getSchedule = async (req, res, next) => {
  try {
    const { date = new Date().toISOString().split('T')[0], startDate, endDate } = req.query;

    const query = {
      $or: [{ userId: req.user._id }, { participants: req.user._id }],
    };
    if (startDate && endDate) {
      query.date = { $gte: startDate, $lte: endDate };
    } else {
      query.date = date;
    }

    const events = await ScheduleEvent.find(query)
      .populate('userId', 'name email')
      .populate('participants', 'name email')
      .sort({ startTime: 1 });
    const conflicts = detectConflicts(events);

    res.status(200).json({
      success: true,
      count: events.length,
      date,
      conflicts,
      events,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Create a schedule event
// @route POST /api/schedule
exports.createEvent = async (req, res, next) => {
  try {
    const {
      title,
      category,
      startTime,
      endTime,
      date,
      notes,
      meetingLink,
      participants,
      isRecurring,
      linkedTaskId,
    } = req.body;

    if (!title || !startTime || !endTime || !date) {
      return res.status(400).json({
        success: false,
        message: 'Please provide title, date, startTime, and endTime',
      });
    }

    if (timeToMinutes(startTime) >= timeToMinutes(endTime)) {
      return res.status(400).json({
        success: false,
        message: 'End time must be after start time',
      });
    }

    const trimmedLink = typeof meetingLink === 'string' ? meetingLink.trim() : '';
    if (trimmedLink && !/^https?:\/\//i.test(trimmedLink)) {
      return res.status(400).json({
        success: false,
        message: 'Meeting link must start with http:// or https://',
      });
    }

    const cleanParticipants = Array.isArray(participants)
      ? [...new Set(participants.map(String))]
          .filter((id) => mongoose.Types.ObjectId.isValid(id) && id !== req.user._id.toString())
      : [];

    const event = await ScheduleEvent.create({
      userId: req.user._id,
      title,
      category: category || 'Coding',
      startTime,
      endTime,
      date,
      notes: notes || '',
      meetingLink: trimmedLink,
      participants: cleanParticipants,
      isRecurring: !!isRecurring,
      linkedTaskId: linkedTaskId || null,
    });

    // Notify invited participants
    if (cleanParticipants.length > 0) {
      await Notification.insertMany(
        cleanParticipants.map((participantId) => ({
          userId: participantId,
          title: `Meeting Scheduled: ${title}`,
          message: `${req.user.name} invited you on ${date} (${startTime} - ${endTime}).`,
          type: 'reminder',
          link: '/calendar',
          isRead: false,
        }))
      );
    }

    // Check if new event introduces any conflicts
    const dayEvents = await ScheduleEvent.find({
      $or: [{ userId: req.user._id }, { participants: req.user._id }],
      date,
    }).sort({ startTime: 1 });
    const conflicts = detectConflicts(dayEvents);

    const populatedEvent = await ScheduleEvent.findById(event._id)
      .populate('userId', 'name email')
      .populate('participants', 'name email');

    res.status(201).json({
      success: true,
      event: populatedEvent,
      conflicts,
      message: 'Schedule event created successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc Update schedule event
// @route PATCH /api/schedule/:id
exports.updateEvent = async (req, res, next) => {
  try {
    let event = await ScheduleEvent.findOne({ _id: req.params.id, userId: req.user._id });

    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    const nextStartTime = req.body.startTime !== undefined ? req.body.startTime : event.startTime;
    const nextEndTime = req.body.endTime !== undefined ? req.body.endTime : event.endTime;

    if (timeToMinutes(nextStartTime) >= timeToMinutes(nextEndTime)) {
      return res.status(400).json({
        success: false,
        message: 'End time must be after start time',
      });
    }

    if (
      req.body.meetingLink !== undefined &&
      req.body.meetingLink !== '' &&
      !/^https?:\/\//i.test(String(req.body.meetingLink).trim())
    ) {
      return res.status(400).json({
        success: false,
        message: 'Meeting link must start with http:// or https://',
      });
    }

    const updates = { ...req.body };
    delete updates.userId;

    if (updates.participants !== undefined) {
      updates.participants = Array.isArray(updates.participants)
        ? [...new Set(updates.participants.map(String))].filter(
            (id) => mongoose.Types.ObjectId.isValid(id) && id !== req.user._id.toString()
          )
        : [];
    }

    event = await ScheduleEvent.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      updates,
      { new: true, runValidators: true }
    )
      .populate('userId', 'name email')
      .populate('participants', 'name email');

    const dayEvents = await ScheduleEvent.find({
      $or: [{ userId: req.user._id }, { participants: req.user._id }],
      date: event.date,
    }).sort({ startTime: 1 });
    const conflicts = detectConflicts(dayEvents);

    res.status(200).json({
      success: true,
      event,
      conflicts,
      message: 'Event updated successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc Delete schedule event
// @route DELETE /api/schedule/:id
exports.deleteEvent = async (req, res, next) => {
  try {
    const event = await ScheduleEvent.findOneAndDelete({ _id: req.params.id, userId: req.user._id });

    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    res.status(200).json({
      success: true,
      message: 'Event deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
