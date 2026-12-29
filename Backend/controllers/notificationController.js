const Notification = require('../models/Notification');
const Task = require('../models/Task');
const Project = require('../models/Project');

// Generate deduplicated deadline notifications for due/overdue tasks & projects
const syncDueDeadlineNotifications = async (userId) => {
  const endOfToday = new Date();
  endOfToday.setHours(23, 59, 59, 999);

  const [dueTasks, dueProjects] = await Promise.all([
    Task.find({
      userId,
      status: { $ne: 'Done' },
      dueDate: { $ne: null, $lte: endOfToday },
    }).select('title dueDate'),
    Project.find({
      userId,
      status: { $ne: 'Completed' },
      deadline: { $ne: null, $lte: endOfToday },
    }).select('name deadline'),
  ]);

  const now = new Date();

  for (const task of dueTasks) {
    const isOverdue = new Date(task.dueDate) < new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const title = isOverdue ? `Overdue Task: ${task.title}` : `Task Due Today: ${task.title}`;
    const exists = await Notification.exists({ userId, type: 'deadline', title });
    if (!exists) {
      const dateLabel = new Date(task.dueDate).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
      await Notification.create({
        userId,
        title,
        message: isOverdue
          ? `Your task "${task.title}" was due on ${dateLabel} and is still pending.`
          : `Your task "${task.title}" is due today (${dateLabel}).`,
        type: 'deadline',
        link: '/tasks',
        isRead: false,
      });
    }
  }

  for (const proj of dueProjects) {
    const isOverdue = new Date(proj.deadline) < new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const title = isOverdue ? `Overdue Project: ${proj.name}` : `Project Due Today: ${proj.name}`;
    const exists = await Notification.exists({ userId, type: 'deadline', title });
    if (!exists) {
      const dateLabel = new Date(proj.deadline).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
      await Notification.create({
        userId,
        title,
        message: isOverdue
          ? `Project "${proj.name}" deadline (${dateLabel}) has passed and is not completed yet.`
          : `Project "${proj.name}" deadline is today (${dateLabel}).`,
        type: 'deadline',
        link: '/projects',
        isRead: false,
      });
    }
  }
};

// @desc Get all user notifications
// @route GET /api/notifications
exports.getNotifications = async (req, res, next) => {
  try {
    await syncDueDeadlineNotifications(req.user._id);

    const notifications = await Notification.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(50);
    const unreadCount = await Notification.countDocuments({ userId: req.user._id, isRead: false });

    res.status(200).json({
      success: true,
      count: notifications.length,
      unreadCount,
      notifications,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Mark single notification as read
// @route PATCH /api/notifications/:id/read
exports.markAsRead = async (req, res, next) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { $set: { isRead: true } },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({ success: false, message: 'Notification not found' });
    }

    const unreadCount = await Notification.countDocuments({ userId: req.user._id, isRead: false });

    res.status(200).json({
      success: true,
      notification,
      unreadCount,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Mark all notifications as read
// @route PATCH /api/notifications/read-all
exports.markAllAsRead = async (req, res, next) => {
  try {
    await Notification.updateMany({ userId: req.user._id, isRead: false }, { $set: { isRead: true } });

    res.status(200).json({
      success: true,
      unreadCount: 0,
      message: 'All notifications marked as read',
    });
  } catch (error) {
    next(error);
  }
};

// @desc Clear/delete all notifications
// @route DELETE /api/notifications
exports.clearNotifications = async (req, res, next) => {
  try {
    await Notification.deleteMany({ userId: req.user._id });

    res.status(200).json({
      success: true,
      message: 'All notifications cleared',
    });
  } catch (error) {
    next(error);
  }
};
