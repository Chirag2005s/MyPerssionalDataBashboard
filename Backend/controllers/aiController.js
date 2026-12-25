const Task = require('../models/Task');
const ScheduleEvent = require('../models/ScheduleEvent');

// @desc Generate AI Daily Plan suggestions based on user tasks and calendar
// @route POST /api/ai/plan-day
exports.planDay = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { date = new Date().toISOString().split('T')[0], workingHours } = req.body;

    // Fetch user's pending and urgent tasks
    const tasks = await Task.find({
      userId,
      status: { $in: ['Todo', 'In Progress'] },
    }).sort({ priority: -1, dueDate: 1 });

    // Fetch current schedule events for that day
    const existingEvents = await ScheduleEvent.find({ userId, date }).sort({ startTime: 1 });

    // Heuristic Smart Scheduler:
    // Sort tasks: Urgent > High > Medium > Low
    const priorityWeight = { Urgent: 4, High: 3, Medium: 2, Low: 1 };
    const sortedTasks = [...tasks].sort(
      (a, b) => (priorityWeight[b.priority] || 0) - (priorityWeight[a.priority] || 0)
    );

    const proposedTimeBlocks = [];
    const suggestions = [];

    // Check for gaps or suggest time-blocks
    if (sortedTasks.length > 0) {
      suggestions.push({
        type: 'priority',
        text: `Prioritized "${sortedTasks[0].title}" as your morning deep-work session due to ${sortedTasks[0].priority} priority.`,
      });
    }

    // Identify conflicts in existing schedule
    for (let i = 0; i < existingEvents.length - 1; i++) {
      const e1 = existingEvents[i];
      const e2 = existingEvents[i + 1];
      if (e1.endTime > e2.startTime) {
        suggestions.push({
          type: 'conflict',
          text: `Conflict detected: "${e1.title}" (${e1.startTime}-${e1.endTime}) overlaps with "${e2.title}" (${e2.startTime}-${e2.endTime}). Recommend shifting "${e2.title}" to ${e1.endTime}.`,
        });
      }
    }

    // Recommended new schedule proposal
    const suggestedSchedule = [
      {
        title: 'Deep Work: ' + (sortedTasks[0]?.title || 'Core API Development'),
        category: 'Coding',
        startTime: '09:00',
        endTime: '11:00',
        reason: 'Optimal morning cognitive window for high-complexity code.',
      },
      {
        title: 'Recharge & Movement Break',
        category: 'Break',
        startTime: '11:00',
        endTime: '11:30',
        reason: 'Prevents burnout between intensive coding sprints.',
      },
      {
        title: sortedTasks[1]?.title || 'System Architecture Review',
        category: 'Work',
        startTime: '11:30',
        endTime: '13:00',
        reason: 'Secondary priority task block.',
      },
      {
        title: 'Lunch & Rest',
        category: 'Break',
        startTime: '13:00',
        endTime: '14:00',
        reason: 'Rest and mental recovery.',
      },
      {
        title: 'TechJourney Sprint & Project Building',
        category: 'Project',
        startTime: '14:00',
        endTime: '16:30',
        reason: 'Focused project momentum block.',
      },
      {
        title: 'Short Break / Walk',
        category: 'Break',
        startTime: '16:30',
        endTime: '17:00',
        reason: 'Post-project decompression.',
      },
      {
        title: 'Node.js / AWS Revision & Reading',
        category: 'Learning',
        startTime: '17:00',
        endTime: '18:30',
        reason: 'Consistent daily technical mastery.',
      },
    ];

    res.status(200).json({
      success: true,
      date,
      aiNotice: 'Review proposed adjustments below. No schedule items are overwritten without your explicit confirmation.',
      analysis: {
        pendingTasksCount: tasks.length,
        urgentTasksCount: tasks.filter((t) => t.priority === 'Urgent').length,
        estimatedTotalMinutes: tasks.reduce((acc, t) => acc + (t.estimatedMinutes || 30), 0),
      },
      suggestions,
      suggestedSchedule,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Generate End-of-Day Summary and Review
// @route POST /api/ai/summarize-day
exports.summarizeDay = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { date = new Date().toISOString().split('T')[0] } = req.body;

    const events = await ScheduleEvent.find({ userId, date });
    const completedEvents = events.filter((e) => e.status === 'completed');
    const skippedEvents = events.filter((e) => e.status === 'skipped');

    const tasksDoneToday = await Task.find({
      userId,
      status: 'Done',
      updatedAt: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) },
    });

    const summaryText = `Great progress today! You completed ${completedEvents.length} of ${events.length} planned schedule blocks and finished ${tasksDoneToday.length} developer tasks. Outstanding focus was demonstrated on backend architecture. 

Tomorrow's primary recommendation is to tackle the remaining overdue items first thing at 09:00 AM before diving into feature requests.`;

    res.status(200).json({
      success: true,
      summary: {
        title: 'Daily Retrospective Summary',
        date,
        totalPlanned: events.length,
        completedCount: completedEvents.length,
        skippedCount: skippedEvents.length,
        tasksDoneTodayCount: tasksDoneToday.length,
        summaryText,
        nextDayActionItems: [
          'Review API integration test coverage',
          'Tackle remaining high-priority database query tuning',
          'Log 2h focus time on TechJourney deployment',
        ],
      },
    });
  } catch (error) {
    next(error);
  }
};
