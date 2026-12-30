import React, { useState, useEffect, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  Plus,
  Video,
  ExternalLink,
  Trash2,
  Edit3,
  X,
  Link2,
  Users,
} from 'lucide-react';

const formatDateStr = (year, month, day) => {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
};

const getMeetingTimingStatus = (ev, now) => {
  const todayStr = formatDateStr(now.getFullYear(), now.getMonth(), now.getDate());
  if (!ev?.date) return 'upcoming';
  if (ev.date < todayStr) return 'past';
  if (ev.date === todayStr) {
    const nowTime = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;
    if (ev.endTime && ev.endTime <= nowTime) return 'past';
    return 'today';
  }
  return 'upcoming';
};

const getTimingBadgeStyle = (timing) => {
  if (timing === 'past') return 'bg-slate-700/50 text-slate-400 border-slate-600/50';
  if (timing === 'today') return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
  return 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30';
};

const getEventStyle = (category) => {
  switch (category) {
    case 'Meeting':
      return 'bg-indigo-500/20 text-indigo-200 border-indigo-500/40';
    case 'College':
      return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
    case 'Work':
      return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
    case 'Project':
      return 'bg-purple-500/20 text-purple-300 border-purple-500/30';
    case 'Learning':
      return 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30';
    case 'Personal':
      return 'bg-amber-500/20 text-amber-300 border-amber-500/30';
    default:
      return 'bg-slate-700/50 text-slate-200 border-slate-600/50';
  }
};

export const CalendarPage = () => {
  const { user, addToast, triggerRefresh, refreshKey } = useApp();
  const [today, setToday] = useState(() => new Date());
  const [currentDate, setCurrentDate] = useState(() => new Date());
  const [events, setEvents] = useState([]);
  const [shareableUsers, setShareableUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Schedule / Edit Meeting Modal State
  const [isModalOpen, setModalOpen] = useState(false);
  const [editingEventId, setEditingEventId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    category: 'Meeting',
    date: formatDateStr(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()),
    startTime: '10:00',
    endTime: '11:00',
    meetingLink: '',
    notes: '',
    participants: [],
  });

  const isEventOwner = (ev) => {
    const ownerId = ev?.userId?._id || ev?.userId;
    return !ownerId || String(ownerId) === String(user?._id);
  };

  useEffect(() => {
    api.schedule
      .getUsers()
      .then((res) => {
        if (res?.users) setShareableUsers(res.users);
      })
      .catch(() => {});
  }, [refreshKey]);

  // View Event Details Modal State
  const [selectedEvent, setSelectedEvent] = useState(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setToday(new Date());
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    try {
      const year = currentDate.getFullYear();
      const month = currentDate.getMonth();
      const daysInMonth = new Date(year, month + 1, 0).getDate();
      const startDate = formatDateStr(year, month, 1);
      const endDate = formatDateStr(year, month, daysInMonth);

      const res = await api.schedule.getSchedule({ startDate, endDate });
      if (res?.events) setEvents(res.events);
    } catch (err) {
      addToast(err.message || 'Failed to load calendar events', 'error');
    } finally {
      setLoading(false);
    }
  }, [currentDate, addToast]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents, refreshKey]);

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const openScheduleModal = (dateStr) => {
    setEditingEventId(null);
    const defaultDate =
      dateStr || formatDateStr(today.getFullYear(), today.getMonth(), today.getDate());
    setFormData({
      title: '',
      category: 'Meeting',
      date: defaultDate,
      startTime: '10:00',
      endTime: '11:00',
      meetingLink: '',
      notes: '',
      participants: [],
    });
    setModalOpen(true);
  };

  const openEditModal = (ev) => {
    setSelectedEvent(null);
    setEditingEventId(ev._id);
    setFormData({
      title: ev.title || '',
      category: ev.category || 'Meeting',
      date: ev.date || formatDateStr(today.getFullYear(), today.getMonth(), today.getDate()),
      startTime: ev.startTime || '10:00',
      endTime: ev.endTime || '11:00',
      meetingLink: ev.meetingLink || '',
      notes: ev.notes || '',
      participants: Array.isArray(ev.participants)
        ? ev.participants.map((p) => String(p._id || p))
        : [],
    });
    setModalOpen(true);
  };

  const toggleParticipant = (userId) => {
    const idStr = String(userId);
    setFormData((prev) => ({
      ...prev,
      participants: prev.participants.includes(idStr)
        ? prev.participants.filter((id) => id !== idStr)
        : [...prev.participants, idStr],
    }));
  };

  const handleSaveEvent = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) return;

    const trimmedLink = formData.meetingLink.trim();
    if (trimmedLink && !/^https?:\/\//i.test(trimmedLink)) {
      addToast('Meeting link must start with http:// or https://', 'error');
      return;
    }

    if (formData.startTime >= formData.endTime) {
      addToast('End time must be after start time', 'error');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...formData,
        title: formData.title.trim(),
        meetingLink: trimmedLink,
      };
      if (editingEventId) {
        await api.schedule.updateEvent(editingEventId, payload);
        addToast('Meeting updated successfully!', 'success');
      } else {
        await api.schedule.createEvent(payload);
        addToast('Meeting scheduled successfully!', 'success');
      }
      setModalOpen(false);
      setEditingEventId(null);
      fetchEvents();
      triggerRefresh();
    } catch (err) {
      addToast(err.message || 'Failed to save meeting', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteEvent = async (ev) => {
    if (!window.confirm(`Delete "${ev.title}"?`)) return;
    try {
      await api.schedule.deleteEvent(ev._id);
      addToast('Meeting deleted', 'info');
      setSelectedEvent(null);
      fetchEvents();
      triggerRefresh();
    } catch (err) {
      addToast(err.message || 'Failed to delete meeting', 'error');
    }
  };

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const startOffset = (firstDayOfMonth + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  const cells = [];
  for (let i = startOffset - 1; i >= 0; i--) {
    cells.push({ dayNum: daysInPrevMonth - i, inMonth: false, dateStr: null });
  }
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push({ dayNum: day, inMonth: true, dateStr: formatDateStr(year, month, day) });
  }
  const remaining = (7 - (cells.length % 7)) % 7;
  for (let nextDay = 1; nextDay <= remaining; nextDay++) {
    cells.push({ dayNum: nextDay, inMonth: false, dateStr: null });
  }

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
            <CalendarIcon className="w-6 h-6 text-indigo-400" />
            Calendar & Meetings
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Schedule meetings with join links, track deadlines, and manage your monthly plan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center rounded-xl bg-[#131b2e] border border-[#212c44] p-1 text-xs">
            <button
              onClick={handlePrevMonth}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-3 font-semibold text-slate-200">
              {monthNames[month]} {year}
            </span>
            <button
              onClick={handleNextMonth}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={() => openScheduleModal()}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-500/20 transition-all flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Schedule Meeting</span>
          </button>
        </div>
      </div>

      {/* Monthly Grid */}
      <div className="p-4 sm:p-6 rounded-3xl bg-[#111828] border border-[#1e273d] shadow-xl space-y-4">
        {/* Days Header */}
        <div className="grid grid-cols-7 gap-2 text-center text-xs font-bold text-slate-400 uppercase tracking-wider pb-2 border-b border-slate-800">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
            <div key={day}>{day}</div>
          ))}
        </div>

        {/* Calendar Days */}
        <div className="grid grid-cols-7 gap-2">
          {cells.map((cell, idx) => {
            const { dayNum, inMonth, dateStr } = cell;
            const isToday =
              inMonth &&
              year === today.getFullYear() &&
              month === today.getMonth() &&
              dayNum === today.getDate();

            const dayEvents = inMonth
              ? events.filter((ev) => ev.date === dateStr)
              : [];

            return (
              <div
                key={idx}
                onClick={() => {
                  if (inMonth && dateStr) openScheduleModal(dateStr);
                }}
                className={`min-h-[100px] p-2 rounded-2xl border transition-all flex flex-col gap-1.5 ${
                  inMonth ? 'cursor-pointer' : 'opacity-40'
                } ${
                  isToday
                    ? 'bg-indigo-600/10 border-indigo-500/50 ring-1 ring-indigo-500/40'
                    : inMonth
                    ? 'bg-[#141d31] border-[#202b43] hover:border-indigo-500/40'
                    : 'bg-[#141d31]/40 border-[#202b43]/50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold ${
                      isToday
                        ? 'bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-bold'
                        : 'text-slate-300'
                    }`}
                  >
                    {dayNum}
                  </span>
                  {isToday && (
                    <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-wider">
                      Today
                    </span>
                  )}
                </div>

                {/* Real Events / Meetings inside Day cell */}
                <div className="space-y-1">
                  {dayEvents.map((ev) => {
                    const isPast = getMeetingTimingStatus(ev, today) === 'past';
                    return (
                      <button
                        type="button"
                        key={ev._id}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedEvent(ev);
                        }}
                        className={`w-full text-left px-1.5 py-1 rounded text-[10px] font-semibold truncate border flex items-center gap-1 transition-all ${
                          isPast ? 'opacity-50 line-through' : 'hover:brightness-125'
                        } ${getEventStyle(ev.category)}`}
                        title={`${ev.startTime} - ${ev.endTime} ${ev.title}${isPast ? ' (Past)' : ''}`}
                      >
                        {ev.meetingLink && <Video className="w-2.5 h-2.5 shrink-0" />}
                        <span className="truncate">
                          {ev.startTime} {ev.title}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {loading && (
          <p className="text-xs text-slate-400 text-center pt-2">Loading calendar events...</p>
        )}
      </div>

      {/* Upcoming Meetings Summary */}
      <div className="p-5 sm:p-6 rounded-3xl bg-[#111828] border border-[#1e273d] shadow-xl space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Video className="w-4 h-4 text-indigo-400" />
            Scheduled Meetings & Events ({events.length})
          </h3>
        </div>

        {events.length === 0 ? (
          <p className="text-xs text-slate-500 text-center py-6">
            No meetings scheduled this month. Click any day or "Schedule Meeting" to add one.
          </p>
        ) : (
          <div className="space-y-2.5">
            {events.map((ev) => {
              const timing = getMeetingTimingStatus(ev, today);
              const isPast = timing === 'past';
              return (
                <div
                  key={ev._id}
                  className={`p-3.5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs transition-colors ${
                    isPast
                      ? 'bg-[#141d31]/50 border-slate-800/80 opacity-75'
                      : 'bg-[#141d31] border-[#202b43] hover:border-indigo-500/40'
                  }`}
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`font-bold truncate ${isPast ? 'text-slate-400' : 'text-white'}`}>
                        {ev.title}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${getEventStyle(
                          ev.category
                        )}`}
                      >
                        {ev.category}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border capitalize ${getTimingBadgeStyle(
                          timing
                        )}`}
                      >
                        {timing}
                      </span>
                      {!isEventOwner(ev) && ev.userId?.name && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-purple-500/15 text-purple-300 border border-purple-500/30">
                          Invited by {ev.userId.name}
                        </span>
                      )}
                      {isEventOwner(ev) && ev.participants?.length > 0 && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-500/15 text-blue-300 border border-blue-500/30 inline-flex items-center gap-1">
                          <Users className="w-2.5 h-2.5" />
                          Shared ({ev.participants.length})
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400 font-mono">
                      <span>{ev.date}</span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {ev.startTime} - {ev.endTime}
                      </span>
                    </div>
                    {ev.notes && <p className="text-[11px] text-slate-400">{ev.notes}</p>}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {ev.meetingLink &&
                      (isPast ? (
                        <button
                          type="button"
                          disabled
                          className="px-3 py-1.5 rounded-xl bg-slate-800/80 text-slate-500 border border-slate-700/60 font-semibold flex items-center gap-1.5 cursor-not-allowed"
                          title="Past meetings cannot be joined"
                        >
                          <Clock className="w-3.5 h-3.5" />
                          <span>Meeting Ended</span>
                        </button>
                      ) : (
                        <a
                          href={ev.meetingLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold flex items-center gap-1.5 transition-colors"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Join Meeting</span>
                        </a>
                      ))}
                    {isEventOwner(ev) && (
                      <>
                        <button
                          onClick={() => openEditModal(ev)}
                          className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white"
                          title="Edit"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteEvent(ev)}
                          className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Schedule / Edit Meeting Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div
            className="w-full max-w-md rounded-3xl bg-[#0f172a] border border-[#23314d] shadow-2xl p-6 space-y-4 text-xs"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Video className="w-4 h-4 text-indigo-400" />
                {editingEventId ? 'Edit Meeting' : 'Schedule Meeting'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEvent} className="space-y-3.5">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Meeting Title</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Client Sync / Team Standup"
                  className="w-full px-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Date</label>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-slate-200 focus:outline-none focus:border-indigo-500"
                  >
                    {['Meeting', 'Work', 'College', 'Coding', 'Project', 'Learning', 'Personal', 'Break'].map(
                      (cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      )
                    )}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Start Time</label>
                  <input
                    type="time"
                    required
                    value={formData.startTime}
                    onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">End Time</label>
                  <input
                    type="time"
                    required
                    value={formData.endTime}
                    onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Meeting Link (Google Meet / Zoom / Teams)
                </label>
                <div className="relative">
                  <Link2 className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="url"
                    value={formData.meetingLink}
                    onChange={(e) => setFormData({ ...formData, meetingLink: e.target.value })}
                    placeholder="https://meet.google.com/abc-defg-hij"
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Notes (Optional)</label>
                <textarea
                  rows="2"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Agenda, participants, or meeting details"
                  className="w-full px-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                ></textarea>
              </div>

              <div className="space-y-2">
                <label className="block text-slate-300 font-semibold flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-indigo-400" />
                  Invite User (visible on both calendars)
                </label>
                <select
                  value=""
                  onChange={(e) => {
                    const selectedId = e.target.value;
                    if (selectedId && !formData.participants.includes(selectedId)) {
                      setFormData((prev) => ({
                        ...prev,
                        participants: [...prev.participants, selectedId],
                      }));
                    }
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-slate-200 focus:outline-none focus:border-indigo-500"
                >
                  <option value="">
                    {shareableUsers.length === 0
                      ? 'No other users available'
                      : 'Select a user to invite...'}
                  </option>
                  {shareableUsers
                    .filter((u) => !formData.participants.includes(String(u._id)))
                    .map((u) => (
                      <option key={u._id} value={String(u._id)}>
                        {u.name} ({u.email})
                      </option>
                    ))}
                </select>

                {formData.participants.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {formData.participants.map((pid) => {
                      const matched = shareableUsers.find((u) => String(u._id) === String(pid));
                      return (
                        <span
                          key={pid}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-200 text-[11px] font-medium"
                        >
                          <span>{matched ? matched.name : pid}</span>
                          <button
                            type="button"
                            onClick={() => toggleParticipant(pid)}
                            className="text-indigo-300 hover:text-rose-400 leading-none"
                            title="Remove invitee"
                          >
                            ×
                          </button>
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white font-semibold shadow-md"
                >
                  {saving ? 'Saving...' : editingEventId ? 'Save Changes' : 'Schedule Meeting'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Selected Event Details Modal */}
      {selectedEvent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          onClick={() => setSelectedEvent(null)}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-[#0f172a] border border-[#23314d] shadow-2xl p-6 space-y-4 text-xs"
            onClick={(e) => e.stopPropagation()}
          >
            {(() => {
              const selectedTiming = getMeetingTimingStatus(selectedEvent, today);
              const isPastSelected = selectedTiming === 'past';
              return (
                <>
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold border ${getEventStyle(
                            selectedEvent.category
                          )}`}
                        >
                          {selectedEvent.category}
                        </span>
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold border capitalize ${getTimingBadgeStyle(
                            selectedTiming
                          )}`}
                        >
                          {selectedTiming}
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-white">{selectedEvent.title}</h3>
                    </div>
                    <button
                      onClick={() => setSelectedEvent(null)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="space-y-2 text-slate-300 font-mono">
                    <p>Date: {selectedEvent.date}</p>
                    <p>
                      Time: {selectedEvent.startTime} - {selectedEvent.endTime}
                    </p>
                    {selectedEvent.userId?.name && (
                      <p className="font-sans text-xs text-slate-400">
                        Organizer: <span className="text-white font-semibold">{selectedEvent.userId.name}</span>
                      </p>
                    )}
                    {selectedEvent.participants?.length > 0 && (
                      <p className="font-sans text-xs text-slate-400">
                        Shared with:{' '}
                        <span className="text-indigo-300 font-medium">
                          {selectedEvent.participants.map((p) => p.name || p.email).join(', ')}
                        </span>
                      </p>
                    )}
                  </div>

                  {selectedEvent.notes && (
                    <p className="text-slate-300 leading-relaxed p-3 rounded-xl bg-[#151f33] border border-slate-800">
                      {selectedEvent.notes}
                    </p>
                  )}

                  {selectedEvent.meetingLink &&
                    (isPastSelected ? (
                      <div className="w-full py-2.5 px-4 rounded-xl bg-slate-800/80 border border-slate-700 text-slate-400 font-semibold flex items-center justify-center gap-2 cursor-not-allowed">
                        <Clock className="w-4 h-4" />
                        <span>Meeting Ended — Cannot Attend Past Meeting</span>
                      </div>
                    ) : (
                      <a
                        href={selectedEvent.meetingLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold flex items-center justify-center gap-2 shadow-md"
                      >
                        <ExternalLink className="w-4 h-4" />
                        <span>Join Meeting</span>
                      </a>
                    ))}
                </>
              );
            })()}

            {isEventOwner(selectedEvent) && (
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  onClick={() => openEditModal(selectedEvent)}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold flex items-center gap-1.5"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  onClick={() => handleDeleteEvent(selectedEvent)}
                  className="px-3.5 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 font-semibold flex items-center gap-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
