const Task = require('../models/Task');
const ScheduleEvent = require('../models/ScheduleEvent');
const Project = require('../models/Project');
const FocusSession = require('../models/FocusSession');

// @desc Get overview dashboard metrics calculated from actual MongoDB data
// @route GET /api/analytics/overview
exports.getOverviewStats = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const now = new Date();
    const today = now.toISOString().split('T')[0];

    const nextWeek = new Date(Date.now() + 7 * 86400000);
    const yesterday = new Date(Date.now() - 86400000);

    // 1. Task metrics
    const [totalTasks, completedTasks, overdueTasks, upcomingDeadlineTasks] = await Promise.all([
      Task.countDocuments({ userId }),
      Task.countDocuments({ userId, status: 'Done' }),
      Task.countDocuments({
        userId,
        dueDate: { $lt: now },
        status: { $ne: 'Done' },
      }),
      Task.countDocuments({
        userId,
        dueDate: { $gte: now, $lte: nextWeek },
        status: { $ne: 'Done' },
      }),
    ]);

    // Tasks created or completed yesterday for delta trend calculation
    const completedYesterday = await Task.countDocuments({
      userId,
      status: 'Done',
      updatedAt: { $gte: yesterday, $lt: now },
    });

    // 2. Focus Time Today
    const todaySessions = await FocusSession.find({ userId, date: today });
    const totalFocusMinutes = todaySessions.reduce((acc, s) => acc + s.durationMinutes, 0);
    const focusHours = Math.floor(totalFocusMinutes / 60);
    const focusMinutes = totalFocusMinutes % 60;
    const formattedFocus = `${focusHours}h ${focusMinutes}m`;

    // 3. Today's Planned vs Completed Schedule
    const todayEvents = await ScheduleEvent.find({ userId, date: today }).sort({ startTime: 1 });
    const totalPlannedEvents = todayEvents.length;
    const completedEvents = todayEvents.filter((e) => e.status === 'completed').length;
    const dailyProgress =
      totalPlannedEvents > 0 ? Math.round((completedEvents / totalPlannedEvents) * 100) : 0;

    // 4. Project Progress
    const projects = await Project.find({ userId }).sort({ updatedAt: -1 }).limit(3);
    const projectProgressList = await Promise.all(
      projects.map(async (p) => {
        const pTasks = await Task.countDocuments({ projectId: p._id, userId });
        const pDone = await Task.countDocuments({ projectId: p._id, userId, status: 'Done' });
        const progress = pTasks > 0 ? Math.round((pDone / pTasks) * 100) : 0;
        return {
          _id: p._id,
          name: p.name,
          description: p.description,
          techStack: p.techStack,
          color: p.color,
          progress,
          totalTasks: pTasks,
          completedTasks: pDone,
        };
      })
    );

    // Calculate real streak for this user
    const distinctDates = await FocusSession.distinct('date', { userId });
    distinctDates.sort().reverse();
    let streakDays = 0;
    const checkDate = new Date();
    for (let i = 0; i < 30; i++) {
      const dateStr = checkDate.toISOString().split('T')[0];
      if (distinctDates.includes(dateStr)) {
        streakDays++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else if (i === 0) {
        checkDate.setDate(checkDate.getDate() - 1);
        const yesterdayStr = checkDate.toISOString().split('T')[0];
        if (distinctDates.includes(yesterdayStr)) {
          streakDays++;
          checkDate.setDate(checkDate.getDate() - 1);
        } else {
          break;
        }
      } else {
        break;
      }
    }

    // 5. Recent Tasks (top 4 for dashboard)
    const recentTasks = await Task.find({ userId })
      .populate('projectId', 'name color')
      .sort({ updatedAt: -1 })
      .limit(4);

    res.status(200).json({
      success: true,
      stats: {
        totalTasks: {
          count: totalTasks,
          deltaText: totalTasks > 0 ? `${totalTasks} total` : 'No tasks yet',
          deltaType: 'positive',
        },
        completedTasks: {
          count: completedTasks,
          deltaText:
            completedYesterday > 0
              ? `↑ ${completedYesterday} since yesterday`
              : completedTasks > 0
              ? `${completedTasks} completed`
              : '0 completed',
          deltaType: 'positive',
        },
        overdueTasks: {
          count: overdueTasks,
          deltaText: overdueTasks > 0 ? `${overdueTasks} overdue` : 'All on track',
          deltaType: overdueTasks > 0 ? 'alert' : 'positive',
        },
        upcomingDeadlines: {
          count: upcomingDeadlineTasks,
          deltaText: 'Next 7 days',
          deltaType: 'neutral',
        },
        focusToday: {
          totalMinutes: totalFocusMinutes,
          formatted: formattedFocus,
          sessionsCount: todaySessions.length,
          completedCount: todaySessions.filter((s) => s.completed).length,
          streakDays,
        },
        dailyProgress: {
          totalPlanned: totalPlannedEvents,
          completed: completedEvents,
          percentage: dailyProgress,
        },
        projectProgress: projectProgressList,
        recentTasks,
        todayEvents,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get weekly productivity chart data calculated from authenticated user's MongoDB records
// @route GET /api/analytics/weekly
exports.getWeeklyAnalytics = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const now = new Date();
    const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const dayOfWeek = now.getDay(); // 0=Sun, 1=Mon...
    const activeIndex = dayOfWeek === 0 ? 6 : dayOfWeek - 1;

    // Build current week (Monday -> Sunday) date strings
    const monday = new Date(now);
    monday.setDate(now.getDate() - activeIndex);
    const weekDates = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      return {
        dateStr: d.toISOString().split('T')[0],
        day: dayNames[i],
        label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      };
    });

    const startDate = weekDates[0].dateStr;
    const endDate = weekDates[6].dateStr;

    const [weekSessions, weekEvents] = await Promise.all([
      FocusSession.find({ userId, date: { $gte: startDate, $lte: endDate } }),
      ScheduleEvent.find({ userId, date: { $gte: startDate, $lte: endDate } }),
    ]);

    const days = weekDates.map((wd) => {
      const minutes = weekSessions
        .filter((s) => s.date === wd.dateStr)
        .reduce((acc, s) => acc + (s.durationMinutes || 0), 0);
      return {
        day: wd.day,
        hours: Math.round((minutes / 60) * 10) / 10,
        date: wd.label,
      };
    });

    const totalWeeklyHours = Math.round(days.reduce((acc, d) => acc + d.hours, 0) * 10) / 10;
    const averageDailyHours = Math.round((totalWeeklyHours / 7) * 10) / 10;

    // Real category distribution from this user's schedule events
    const categoryColors = {
      Coding: '#6366f1',
      Work: '#10b981',
      Backend: '#10b981',
      College: '#3b82f6',
      Learning: '#06b6d4',
      Project: '#f59e0b',
      Personal: '#8b5cf6',
      Break: '#64748b',
    };

    const catMinutes = {};
    for (const ev of weekEvents) {
      if (!ev.startTime || !ev.endTime) continue;
      const [sh, sm] = ev.startTime.split(':').map(Number);
      const [eh, em] = ev.endTime.split(':').map(Number);
      const diff = Math.max(0, eh * 60 + em - (sh * 60 + sm));
      const cat = ev.category || 'Other';
      catMinutes[cat] = (catMinutes[cat] || 0) + diff;
    }

    const totalCatMinutes = Object.values(catMinutes).reduce((a, b) => a + b, 0);
    const categoryDistribution =
      totalCatMinutes > 0
        ? Object.entries(catMinutes).map(([name, mins]) => ({
            name,
            hours: Math.round((mins / 60) * 10) / 10,
            percentage: Math.round((mins / totalCatMinutes) * 100),
            color: categoryColors[name] || '#6366f1',
          }))
        : [];

    res.status(200).json({
      success: true,
      weekly: {
        days,
        activeIndex,
        totalWeeklyHours,
        averageDailyHours,
        categoryDistribution,
      },
    });
  } catch (error) {
    next(error);
  }
};
