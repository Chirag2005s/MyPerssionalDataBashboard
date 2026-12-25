import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import {
  Calendar as CalendarIcon,
  CheckCircle2,
  Clock,
  AlertCircle,
  TrendingUp,
  TrendingDown,
  ArrowRight,
  Plus,
  Play,
  Flame,
  Check,
  CheckSquare,
  Globe,
  Code2,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  FolderGit2,
  Layers,
  Sparkles,
} from 'lucide-react';

export const DashboardPage = () => {
  const { user, setCurrentPage, addToast, triggerRefresh, refreshKey, setActiveFocusTask } = useApp();

  const [overview, setOverview] = useState(null);
  const [weekly, setWeekly] = useState(null);
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(true);

  // Quick Add Form State
  const [quickTitle, setQuickTitle] = useState('');
  const [quickType, setQuickType] = useState('Task');
  const [adding, setAdding] = useState(false);

  // Mini Calendar Month Navigation (real-time date)
  const [today, setToday] = useState(() => new Date());
  const [calendarDate, setCalendarDate] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setToday(new Date());
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  const formattedToday = today.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const buildMiniCalendarCells = (dateObj, activeToday) => {
    const year = dateObj.getFullYear();
    const month = dateObj.getMonth();
    const firstDayOfMonth = new Date(year, month, 1).getDay(); // 0=Sun..6=Sat
    const startOffset = (firstDayOfMonth + 6) % 7; // Mon=0..Sun=6
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrevMonth = new Date(year, month, 0).getDate();

    const cells = [];
    for (let i = startOffset - 1; i >= 0; i--) {
      cells.push({ d: String(daysInPrevMonth - i), muted: true, active: false });
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const isActive =
        year === activeToday.getFullYear() &&
        month === activeToday.getMonth() &&
        day === activeToday.getDate();
      cells.push({ d: String(day), muted: false, active: isActive });
    }
    const remaining = (7 - (cells.length % 7)) % 7;
    for (let nextDay = 1; nextDay <= remaining; nextDay++) {
      cells.push({ d: String(nextDay), muted: true, active: false });
    }
    return cells;
  };

  const miniCalendarCells = buildMiniCalendarCells(calendarDate, today);
  const miniCalendarLabel = calendarDate.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [overviewRes, weeklyRes, notifRes] = await Promise.all([
          api.analytics.getOverviewStats(),
          api.analytics.getWeeklyAnalytics(),
          api.notifications.getNotifications(),
        ]);
        if (overviewRes?.stats) setOverview(overviewRes.stats);
        if (weeklyRes?.weekly) setWeekly(weeklyRes.weekly);
        if (notifRes?.notifications) setReminders(notifRes.notifications.slice(0, 3));
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [refreshKey]);

  // Handle Quick Add submit
  const handleQuickAdd = async (e) => {
    e.preventDefault();
    if (!quickTitle.trim()) return;
    setAdding(true);
    try {
      if (quickType === 'Task') {
        await api.tasks.createTask({
          title: quickTitle.trim(),
          priority: 'Medium',
          status: 'Todo',
          category: 'Backend',
          dueDate: new Date(),
        });
        addToast(`Task "${quickTitle}" created!`, 'success');
      } else if (quickType === 'Event') {
        const todayStr = new Date().toISOString().split('T')[0];
        await api.schedule.createEvent({
          title: quickTitle.trim(),
          category: 'Coding',
          startTime: '15:00',
          endTime: '16:00',
          date: todayStr,
        });
        addToast(`Event "${quickTitle}" added to today's schedule!`, 'success');
      } else {
        await api.notes.createNote({
          title: quickTitle.trim(),
          category: 'Snippet',
          content: 'Quick note taken from dashboard.',
        });
        addToast(`Note "${quickTitle}" saved!`, 'success');
      }
      setQuickTitle('');
      triggerRefresh();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setAdding(false);
    }
  };

  // Toggle task completed from recent tasks
  const handleToggleTask = async (task) => {
    if (!task._id || String(task._id).startsWith('temp-')) return;
    const newStatus = task.status === 'Done' ? 'Todo' : 'Done';
    try {
      await api.tasks.updateTask(task._id, { status: newStatus });
      addToast(`Task marked as ${newStatus}`, 'info');
      triggerRefresh();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  // Start focus session CTA
  const handleStartFocus = () => {
    setActiveFocusTask({ title: 'Deep Work Sprint', duration: 25 });
    setCurrentPage('focus');
  };

  // Format greeting
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  // Category Badge Styles matching screenshot
  const getCategoryBadge = (cat) => {
    switch (cat) {
      case 'College':
        return 'bg-blue-500/15 text-blue-400 border-blue-500/30';
      case 'Work':
        return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';
      case 'Coding':
        return 'bg-indigo-500/15 text-indigo-400 border-indigo-500/30';
      case 'Project':
        return 'bg-amber-500/15 text-amber-400 border-amber-500/30';
      case 'Learning':
        return 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30';
      default:
        return 'bg-slate-500/15 text-slate-400 border-slate-500/30';
    }
  };

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-200">
      {/* 1. Header & Motivational Quote Card */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white flex items-center gap-2">
            {getGreeting()}, {user?.name?.split(' ')[0] || 'Rahul'}! 👋
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Here's what's happening with your day.
          </p>
          <div className="inline-flex items-center gap-2 mt-3 px-3 py-1.5 rounded-xl bg-[#131b2e] border border-[#212c44] text-xs font-medium text-slate-300">
            <CalendarIcon className="w-3.5 h-3.5 text-indigo-400" />
            <span>{formattedToday}</span>
          </div>
        </div>

        {/* Developer Quote Card */}
        <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-[#121a2d] border border-[#1f2a42] max-w-sm shadow-md">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0">
            <Code2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs italic font-medium text-slate-200">
              "Small steps every day lead to big results."
            </p>
            <div className="flex items-center gap-1 mt-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
              <span className="text-[10px] text-slate-400">Developer Mindset</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Top Metric Stat Cards (4 Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Tasks */}
        <div className="p-5 rounded-2xl bg-[#111828] border border-[#1e273d] shadow-lg flex items-center justify-between group hover:border-blue-500/40 transition-all">
          <div className="space-y-1">
            <span className="text-xs text-slate-400 font-medium">Total Tasks</span>
            <h3 className="text-2xl font-bold text-white tracking-tight">
              {overview?.totalTasks?.count ?? 0}
            </h3>
            <div className="flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
              <TrendingUp className="w-3 h-3" />
              <span>{overview?.totalTasks?.deltaText || '—'}</span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 group-hover:scale-105 transition-transform">
            <CheckSquare className="w-6 h-6 stroke-[2]" />
          </div>
        </div>

        {/* Completed */}
        <div className="p-5 rounded-2xl bg-[#111828] border border-[#1e273d] shadow-lg flex items-center justify-between group hover:border-emerald-500/40 transition-all">
          <div className="space-y-1">
            <span className="text-xs text-slate-400 font-medium">Completed</span>
            <h3 className="text-2xl font-bold text-white tracking-tight">
              {overview?.completedTasks?.count ?? 0}
            </h3>
            <div className="flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
              <TrendingUp className="w-3 h-3" />
              <span>{overview?.completedTasks?.deltaText || '—'}</span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 group-hover:scale-105 transition-transform">
            <CheckCircle2 className="w-6 h-6 stroke-[2]" />
          </div>
        </div>

        {/* Overdue */}
        <div className="p-5 rounded-2xl bg-[#111828] border border-[#1e273d] shadow-lg flex items-center justify-between group hover:border-rose-500/40 transition-all">
          <div className="space-y-1">
            <span className="text-xs text-slate-400 font-medium">Overdue</span>
            <h3 className="text-2xl font-bold text-white tracking-tight">
              {overview?.overdueTasks?.count ?? 0}
            </h3>
            <div className="flex items-center gap-1 text-[11px] font-semibold text-rose-400">
              <TrendingDown className="w-3 h-3" />
              <span>{overview?.overdueTasks?.deltaText || '—'}</span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400 group-hover:scale-105 transition-transform">
            <AlertCircle className="w-6 h-6 stroke-[2]" />
          </div>
        </div>

        {/* Upcoming Deadlines */}
        <div className="p-5 rounded-2xl bg-[#111828] border border-[#1e273d] shadow-lg flex items-center justify-between group hover:border-purple-500/40 transition-all">
          <div className="space-y-1">
            <span className="text-xs text-slate-400 font-medium">Upcoming Deadlines</span>
            <h3 className="text-2xl font-bold text-white tracking-tight">
              {overview?.upcomingDeadlines?.count ?? 0}
            </h3>
            <span className="text-[11px] text-slate-400 font-medium">
              {overview?.upcomingDeadlines?.deltaText || 'Next 7 days'}
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 group-hover:scale-105 transition-transform">
            <CalendarIcon className="w-6 h-6 stroke-[2]" />
          </div>
        </div>
      </div>

      {/* 3. Main Bento Dashboard 3-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 xl:gap-6 items-stretch">
        {/* LEFT COLUMN: Today's Schedule & Project Progress (4 Cols) */}
        <div className="lg:col-span-4 flex flex-col gap-5 xl:gap-6">
          {/* Today's Schedule Card */}
          <div className="p-5 rounded-2xl bg-[#111828] border border-[#1e273d] shadow-lg">
            <div className="flex items-center justify-between pb-4 border-b border-[#1b2234]">
              <div className="flex items-center gap-2">
                <CalendarIcon className="w-4 h-4 text-indigo-400" />
                <h3 className="text-sm font-bold text-white">Today's Schedule</h3>
              </div>
              <button
                onClick={() => setCurrentPage('calendar')}
                className="text-xs text-indigo-400 hover:text-indigo-300 font-medium flex items-center gap-1 group"
              >
                View Calendar
                <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>

            {/* Timeline Items */}
            <div className="pt-4 space-y-3.5 relative">
              {overview?.todayEvents?.length > 0 ? (
                <>
                  {/* Vertical connector line */}
                  <div className="absolute left-1 top-6 bottom-4 w-0.5 bg-gradient-to-b from-indigo-500/40 via-emerald-500/30 to-purple-500/40"></div>

                  {overview.todayEvents.map((event, idx) => (
                    <div key={event._id || idx} className="flex items-center justify-between gap-3 text-xs pl-4 relative group">
                      {/* Timeline node */}
                      <span
                        className={`absolute -left-[5px] top-2 w-2.5 h-2.5 rounded-full ring-4 ring-[#111828] ${
                          event.category === 'College'
                            ? 'bg-blue-400'
                            : event.category === 'Work'
                            ? 'bg-emerald-400'
                            : event.category === 'Coding'
                            ? 'bg-purple-400'
                            : event.category === 'Project'
                            ? 'bg-amber-400'
                            : 'bg-cyan-400'
                        }`}
                      ></span>

                      <span className="font-mono text-slate-400 text-[11px] shrink-0 font-medium">
                        {event.startTime} - {event.endTime}
                      </span>

                      <span className="font-semibold text-slate-200 truncate flex-1 group-hover:text-white transition-colors">
                        {event.title}
                      </span>

                      <span
                        className={`px-2 py-0.5 text-[10px] font-semibold rounded-full border ${getCategoryBadge(
                          event.category
                        )}`}
                      >
                        {event.category}
                      </span>

                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 ${
                          event.status === 'completed' ? 'text-emerald-400/80' : 'text-slate-600'
                        }`}
                      />
                    </div>
                  ))}
                </>
              ) : (
                <p className="text-xs text-slate-500 text-center py-4">
                  No events scheduled for today.
                </p>
              )}
            </div>
          </div>

          {/* Project Progress Card */}
          <div className="p-5 rounded-2xl bg-[#111828] border border-[#1e273d] shadow-lg flex-1 flex flex-col">
            <div className="flex items-center justify-between pb-4 border-b border-[#1b2234]">
              <div className="flex items-center gap-2">
                <FolderGit2 className="w-4 h-4 text-purple-400" />
                <h3 className="text-sm font-bold text-white">Project Progress</h3>
              </div>
              <button
                onClick={() => setCurrentPage('projects')}
                className="text-xs text-indigo-400 hover:text-indigo-300 font-medium flex items-center gap-1 group"
              >
                View All
                <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>

            <div className="pt-4 space-y-4">
              {overview?.projectProgress?.length > 0 ? (
                overview.projectProgress.map((proj) => (
                  <div key={proj._id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
                          <Layers className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="font-semibold text-white">{proj.name}</p>
                          <p className="text-[10px] text-slate-400">{proj.description}</p>
                        </div>
                      </div>
                      <span className="font-mono text-xs font-bold text-purple-300">
                        {proj.progress ?? 0}%
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-blue-500 to-purple-500"
                        style={{
                          width: `${proj.progress ?? 0}%`,
                          ...(proj.color ? { backgroundColor: proj.color } : {}),
                        }}
                      ></div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-500 text-center py-4">No projects found.</p>
              )}
            </div>
          </div>
        </div>

        {/* MIDDLE COLUMN: Weekly Productivity, Focus Time & Recent Tasks (5 Cols) */}
        <div className="lg:col-span-5 flex flex-col gap-5 xl:gap-6">
          {/* Weekly Productivity Bar Chart Card */}
          <div className="p-5 rounded-2xl bg-[#111828] border border-[#1e273d] shadow-lg">
            <div className="flex items-center justify-between pb-3">
              <h3 className="text-sm font-bold text-white">Weekly Productivity</h3>
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#151f33] border border-slate-700/60 text-xs text-slate-300">
                <span>This Week</span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </div>
            </div>

            {/* Weekly Bar Chart from DB */}
            <div className="pt-4 flex items-end justify-between gap-2.5 h-40 px-2">
              {weekly?.days?.length > 0 ? (
                (() => {
                  const maxHours = Math.max(...weekly.days.map((d) => d.hours || 0), 1);
                  return weekly.days.map((item, idx) => {
                    const isActive = idx === weekly.activeIndex;
                    const heightPct = `${Math.round(((item.hours || 0) / maxHours) * 100)}%`;
                    return (
                      <div key={idx} className="flex-1 flex flex-col items-center gap-2 group h-full justify-end">
                        <div className="w-full flex justify-center items-end h-28 relative">
                          {isActive && (
                            <span className="absolute -top-3 w-1.5 h-1.5 rounded-full bg-blue-300 shadow-md shadow-blue-400 animate-pulse"></span>
                          )}
                          <div
                            style={{ height: heightPct }}
                            className={`w-full max-w-[28px] rounded-t-lg transition-all group-hover:opacity-100 ${
                              isActive
                                ? 'bg-gradient-to-t from-blue-600 via-indigo-500 to-blue-400 shadow-lg shadow-blue-500/30'
                                : 'bg-indigo-600/80 group-hover:bg-indigo-500'
                            }`}
                          ></div>
                        </div>
                        <div className="text-center">
                          <p className="text-[11px] font-semibold text-slate-300">{item.day}</p>
                          <p className="text-[10px] text-slate-400 font-mono">{item.hours}h</p>
                        </div>
                      </div>
                    );
                  });
                })()
              ) : (
                <p className="w-full text-xs text-slate-500 text-center self-center">
                  No weekly data available.
                </p>
              )}
            </div>
          </div>

          {/* Focus Time & Circular Gauge */}
          <div className="p-5 rounded-2xl bg-[#111828] border border-[#1e273d] shadow-lg">
            <h3 className="text-sm font-bold text-white mb-4">Focus Time</h3>

            <div className="flex items-center justify-between gap-6">
              {/* Circular Ring Progress */}
              <div className="relative w-28 h-28 flex items-center justify-center shrink-0">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    fill="transparent"
                    stroke="#1e293b"
                    strokeWidth="8"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    fill="transparent"
                    stroke="url(#focusGradient)"
                    strokeWidth="8"
                    strokeDasharray="251.2"
                    strokeDashoffset={
                      251.2 - 251.2 * Math.min((overview?.focusToday?.totalMinutes ?? 0) / 240, 1)
                    }
                    strokeLinecap="round"
                  />
                  <defs>
                    <linearGradient id="focusGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#3b82f6" />
                      <stop offset="100%" stopColor="#10b981" />
                    </linearGradient>
                  </defs>
                </svg>

                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-base font-extrabold text-white">
                    {overview?.focusToday?.formatted || '0h 0m'}
                  </span>
                  <span className="text-[10px] text-slate-400 font-medium">today</span>
                </div>
              </div>

              {/* Stats breakdown */}
              <div className="flex-1 space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-slate-300">
                    <Clock className="w-3.5 h-3.5 text-rose-400" />
                    <span>Pomodoro Sessions</span>
                  </div>
                  <span className="font-bold text-white font-mono">
                    {overview?.focusToday?.sessionsCount ?? 0}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-slate-300">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Completed</span>
                  </div>
                  <span className="font-bold text-white font-mono">
                    {overview?.focusToday?.completedCount ?? 0}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-slate-300">
                    <Flame className="w-3.5 h-3.5 text-amber-500" />
                    <span>Current Streak</span>
                  </div>
                  <span className="font-bold text-amber-400 font-mono">
                    {overview?.focusToday?.streakDays ?? 0} days
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Tasks Card */}
          <div className="p-5 rounded-2xl bg-[#111828] border border-[#1e273d] shadow-lg flex-1 flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-[#1b2234]">
              <div className="flex items-center gap-2">
                <CheckSquare className="w-4 h-4 text-blue-400" />
                <h3 className="text-sm font-bold text-white">Recent Tasks</h3>
              </div>
              <button
                onClick={() => setCurrentPage('tasks')}
                className="text-xs text-indigo-400 hover:text-indigo-300 font-medium"
              >
                View All
              </button>
            </div>

            <div className="pt-3 space-y-2.5">
              {overview?.recentTasks?.length > 0 ? (
                overview.recentTasks.map((t, idx) => {
                  const task = {
                    _id: t._id,
                    title: t.title,
                    tag: t.category || 'Backend',
                    priority: t.priority || 'Medium',
                    date: t.dueDate
                      ? new Date(t.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                      : 'Today',
                    done: t.status === 'Done',
                  };
                  return (
                    <div
                      key={task._id || idx}
                      className="flex items-center justify-between gap-3 p-2.5 rounded-xl hover:bg-[#151f33] transition-colors text-xs group"
                    >
                      <div className="flex items-center gap-2.5 flex-1 truncate">
                        <button
                          onClick={() =>
                            handleToggleTask({ _id: task._id, status: task.done ? 'Done' : 'Todo' })
                          }
                          className={`w-4 h-4 rounded-md flex items-center justify-center transition-colors border ${
                            task.done
                              ? 'bg-indigo-600 border-indigo-500 text-white'
                              : 'border-slate-600 hover:border-indigo-400'
                          }`}
                        >
                          {task.done && <Check className="w-3 h-3 stroke-[3]" />}
                        </button>
                        <span
                          className={`font-medium truncate ${
                            task.done ? 'line-through text-slate-400' : 'text-slate-200 group-hover:text-white'
                          }`}
                        >
                          {task.title}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="px-2 py-0.5 rounded-md text-[10px] bg-slate-800 text-slate-300">
                          {task.tag}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-semibold ${
                            task.priority === 'High'
                              ? 'bg-rose-500/15 text-rose-400'
                              : 'bg-amber-500/15 text-amber-400'
                          }`}
                        >
                          {task.priority}
                        </span>
                        <span className="text-[11px] text-slate-400">{task.date}</span>
                        <span
                          className={`w-2 h-2 rounded-full border ${
                            task.done ? 'border-indigo-500 bg-indigo-500' : 'border-slate-600'
                          }`}
                        ></span>
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="text-xs text-slate-500 text-center py-4">No tasks found.</p>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Mini Calendar, Quick Add & Upcoming Reminders (3 Cols) */}
        <div className="lg:col-span-3 flex flex-col gap-5 xl:gap-6">
          {/* Mini Calendar Widget */}
          <div className="p-4 rounded-2xl bg-[#111828] border border-[#1e273d] shadow-lg">
            <div className="flex items-center justify-between pb-3">
              <h4 className="text-xs font-bold text-white tracking-wide">{miniCalendarLabel}</h4>
              <div className="flex items-center gap-1">
                <button
                  onClick={() =>
                    setCalendarDate(
                      new Date(calendarDate.getFullYear(), calendarDate.getMonth() - 1, 1)
                    )
                  }
                  className="p-1 rounded text-slate-400 hover:text-white"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() =>
                    setCalendarDate(
                      new Date(calendarDate.getFullYear(), calendarDate.getMonth() + 1, 1)
                    )
                  }
                  className="p-1 rounded text-slate-400 hover:text-white"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 gap-1 text-center text-[10px]">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
                <span key={day} className="text-slate-400 font-semibold py-1">
                  {day}
                </span>
              ))}

              {miniCalendarCells.map((item, idx) => (
                <div key={idx} className="py-1 flex items-center justify-center">
                  <span
                    className={`w-6 h-6 flex items-center justify-center rounded-full font-medium transition-all ${
                      item.active
                        ? 'bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-bold shadow-md shadow-indigo-500/50 ring-2 ring-indigo-400'
                        : item.muted
                        ? 'text-slate-600'
                        : 'text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    {item.d}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Add Widget */}
          <div className="p-4 rounded-2xl bg-[#111828] border border-[#1e273d] shadow-lg space-y-3">
            <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
              <Plus className="w-3.5 h-3.5 text-indigo-400" />
              Quick Add
            </h4>

            <form onSubmit={handleQuickAdd} className="space-y-2.5">
              <input
                type="text"
                value={quickTitle}
                onChange={(e) => setQuickTitle(e.target.value)}
                placeholder="What do you want to do?"
                className="w-full px-3 py-2 rounded-xl bg-[#151f33] border border-slate-700/60 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500"
              />

              <div className="flex items-center gap-2">
                <select
                  value={quickType}
                  onChange={(e) => setQuickType(e.target.value)}
                  className="flex-1 px-3 py-1.5 rounded-xl bg-[#151f33] border border-slate-700/60 text-xs text-slate-300 focus:outline-none"
                >
                  <option value="Task">Task</option>
                  <option value="Event">Event</option>
                  <option value="Note">Note</option>
                </select>

                <button
                  type="submit"
                  disabled={adding}
                  className="px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md transition-all"
                >
                  Add
                </button>
              </div>
            </form>

            {/* Start Focus Session Gradient Button matching screenshot */}
            <button
              onClick={handleStartFocus}
              className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-500/25 flex items-center justify-center gap-2 transition-all group"
            >
              <Play className="w-3.5 h-3.5 fill-white group-hover:scale-110 transition-transform" />
              <span>Start Focus Session</span>
            </button>
          </div>

          {/* Upcoming Reminders Widget */}
          <div className="p-4 rounded-2xl bg-[#111828] border border-[#1e273d] shadow-lg flex-1 flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-[#1b2234]">
              <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-indigo-400" />
                Upcoming Reminders
              </h4>
              <button
                onClick={() => setCurrentPage('notifications')}
                className="text-[11px] text-indigo-400 hover:text-indigo-300 font-medium"
              >
                View All
              </button>
            </div>

            <div className="pt-3 space-y-3 text-xs">
              {reminders.length > 0 ? (
                reminders.map((item) => (
                  <div key={item._id} className="flex items-start gap-2.5">
                    <span
                      className={`w-2.5 h-2.5 rounded-full shrink-0 mt-1 shadow-sm ${
                        item.type === 'deadline'
                          ? 'bg-rose-500 shadow-rose-500/50'
                          : item.type === 'streak'
                          ? 'bg-emerald-500 shadow-emerald-500/50'
                          : 'bg-blue-500 shadow-blue-500/50'
                      }`}
                    ></span>
                    <div>
                      <p className="font-semibold text-slate-200">{item.title}</p>
                      <p className="text-[11px] text-slate-400">{item.message}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-500 text-center py-3">No upcoming reminders.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
