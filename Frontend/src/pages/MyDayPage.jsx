import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import {
  CalendarDays,
  Plus,
  Clock,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Filter,
  Check,
  Calendar,
  Layers,
  ArrowRight,
} from 'lucide-react';

export const MyDayPage = () => {
  const { addToast, triggerRefresh, refreshKey, setAiModalOpen } = useApp();

  const [currentDate, setCurrentDate] = useState(new Date().toISOString().split('T')[0]);
  const [events, setEvents] = useState([]);
  const [conflicts, setConflicts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState('All');

  // New Event Form State
  const [isAddModalOpen, setAddModalOpen] = useState(false);
  const [newEvent, setNewEvent] = useState({
    title: '',
    category: 'Coding',
    startTime: '09:00',
    endTime: '10:00',
    notes: '',
  });

  // Daily Review Modal State
  const [isReviewOpen, setReviewOpen] = useState(false);

  const categories = ['All', 'College', 'Work', 'Coding', 'Project', 'Learning', 'Personal', 'Break'];

  const fetchSchedule = async () => {
    setLoading(true);
    try {
      const res = await api.schedule.getSchedule(currentDate);
      if (res?.events) setEvents(res.events);
      if (res?.conflicts) setConflicts(res.conflicts);
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSchedule();
  }, [currentDate, refreshKey]);

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    if (!newEvent.title.trim()) return;

    try {
      const res = await api.schedule.createEvent({
        ...newEvent,
        date: currentDate,
      });
      addToast('Time block scheduled!', 'success');
      setAddModalOpen(false);
      setNewEvent({ title: '', category: 'Coding', startTime: '09:00', endTime: '10:00', notes: '' });
      fetchSchedule();
      triggerRefresh();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      await api.schedule.updateEvent(id, { status });
      addToast(`Activity marked as ${status}`, 'info');
      fetchSchedule();
      triggerRefresh();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleDeleteEvent = async (id) => {
    try {
      await api.schedule.deleteEvent(id);
      addToast('Time block deleted', 'info');
      fetchSchedule();
      triggerRefresh();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleDateShift = (deltaDays) => {
    const d = new Date(currentDate);
    d.setDate(d.getDate() + deltaDays);
    setCurrentDate(d.toISOString().split('T')[0]);
  };

  const filteredEvents =
    categoryFilter === 'All' ? events : events.filter((e) => e.category === categoryFilter);

  // Time grid hours (08:00 to 22:00)
  const hours = Array.from({ length: 15 }, (_, i) => i + 8);

  const getCategoryColor = (cat) => {
    switch (cat) {
      case 'College':
        return 'border-blue-500/40 bg-blue-500/10 text-blue-300';
      case 'Work':
        return 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300';
      case 'Coding':
        return 'border-indigo-500/40 bg-indigo-500/10 text-indigo-300';
      case 'Project':
        return 'border-amber-500/40 bg-amber-500/10 text-amber-300';
      case 'Learning':
        return 'border-cyan-500/40 bg-cyan-500/10 text-cyan-300';
      case 'Break':
        return 'border-slate-500/40 bg-slate-500/10 text-slate-300';
      default:
        return 'border-purple-500/40 bg-purple-500/10 text-purple-300';
    }
  };

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-200">
      {/* Header & Date Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
            <CalendarDays className="w-6 h-6 text-indigo-400" />
            My Day — Time-Block Planner
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Structure your day into deliberate coding, learning, and rest intervals.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Date Picker Controls */}
          <div className="flex items-center rounded-xl bg-[#131b2e] border border-[#212c44] p-1 text-xs">
            <button
              onClick={() => handleDateShift(-1)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-3 font-semibold text-slate-200 font-mono">{currentDate}</span>
            <button
              onClick={() => handleDateShift(1)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Daily Review Button */}
          <button
            onClick={() => setReviewOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-[#131b2e] hover:bg-[#1a253f] border border-[#212c44] text-xs font-semibold text-slate-200 transition-all flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5 text-indigo-400" />
            <span>Daily Review</span>
          </button>

          {/* Add Block Button */}
          <button
            onClick={() => setAddModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-500/20 transition-all flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add Block</span>
          </button>
        </div>
      </div>

      {/* Conflict Detection Banner */}
      {conflicts.length > 0 && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300 space-y-2">
          <div className="flex items-center gap-2 font-bold text-rose-200">
            <AlertTriangle className="w-4 h-4 text-rose-400" />
            <span>Schedule Conflict Warning ({conflicts.length})</span>
          </div>
          <ul className="list-disc pl-5 space-y-1">
            {conflicts.map((c, i) => (
              <li key={i}>{c.message}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Category Pills Filter */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategoryFilter(cat)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all shrink-0 ${
              categoryFilter === cat
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20'
                : 'bg-[#131b2e] text-slate-400 hover:text-white border border-[#212c44]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Timeline Layout */}
      <div className="p-6 rounded-3xl bg-[#111828] border border-[#1e273d] shadow-xl space-y-4">
        {filteredEvents.length === 0 ? (
          <div className="text-center py-16">
            <CalendarDays className="w-12 h-12 text-slate-600 mx-auto mb-3" />
            <p className="text-sm font-semibold text-white">No scheduled time blocks for this date</p>
            <p className="text-xs text-slate-400 mt-1 mb-4">
              Plan your activities or ask AI to generate an optimal flow.
            </p>
            <div className="flex items-center justify-center gap-3">
              <button
                onClick={() => setAddModalOpen(true)}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md"
              >
                + Add Time Block
              </button>
              <button
                onClick={() => setAiModalOpen(true)}
                className="px-4 py-2 rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 text-xs font-semibold flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                AI Schedule Assistant
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredEvents.map((event) => {
              const isCompleted = event.status === 'completed';
              const isSkipped = event.status === 'skipped';

              return (
                <div
                  key={event._id}
                  className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 group ${
                    isCompleted
                      ? 'bg-slate-900/40 border-slate-800 opacity-70'
                      : isSkipped
                      ? 'bg-rose-950/20 border-rose-900/40 opacity-60'
                      : getCategoryColor(event.category)
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-black/40 border border-white/10 shrink-0">
                      {event.startTime} - {event.endTime}
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center gap-2.5">
                        <h4
                          className={`text-sm font-bold ${
                            isCompleted ? 'line-through text-slate-400' : 'text-white'
                          }`}
                        >
                          {event.title}
                        </h4>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-black/30 border border-white/10">
                          {event.category}
                        </span>
                        {event.status !== 'scheduled' && (
                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                              isCompleted
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : 'bg-rose-500/20 text-rose-300'
                            }`}
                          >
                            {event.status.toUpperCase()}
                          </span>
                        )}
                      </div>

                      {event.notes && (
                        <p className="text-xs text-slate-300 opacity-80">{event.notes}</p>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                    <button
                      onClick={() => handleUpdateStatus(event._id, 'completed')}
                      className={`p-2 rounded-xl text-xs font-semibold transition-colors ${
                        isCompleted
                          ? 'bg-emerald-600 text-white'
                          : 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'
                      }`}
                      title="Mark Completed"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => handleUpdateStatus(event._id, 'skipped')}
                      className={`p-2 rounded-xl text-xs font-semibold transition-colors ${
                        isSkipped
                          ? 'bg-rose-600 text-white'
                          : 'bg-rose-500/10 text-rose-400 hover:bg-rose-500/20'
                      }`}
                      title="Mark Skipped"
                    >
                      <XCircle className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => handleDeleteEvent(event._id)}
                      className="p-2 rounded-xl text-slate-500 hover:text-rose-400 hover:bg-slate-800 transition-colors text-xs"
                      title="Delete Block"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add Block Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
          <div
            className="w-full max-w-md rounded-3xl bg-[#0f172a] border border-[#23314d] shadow-2xl p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-bold text-white">Schedule Time Block</h3>

            <form onSubmit={handleCreateEvent} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={newEvent.title}
                  onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                  placeholder="e.g. Build GraphQL API endpoints"
                  className="w-full px-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Category</label>
                <select
                  value={newEvent.category}
                  onChange={(e) => setNewEvent({ ...newEvent, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-slate-200 focus:outline-none"
                >
                  {categories
                    .filter((c) => c !== 'All')
                    .map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Start Time</label>
                  <input
                    type="time"
                    required
                    value={newEvent.startTime}
                    onChange={(e) => setNewEvent({ ...newEvent, startTime: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">End Time</label>
                  <input
                    type="time"
                    required
                    value={newEvent.endTime}
                    onChange={(e) => setNewEvent({ ...newEvent, endTime: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Notes (Optional)</label>
                <textarea
                  rows="2"
                  value={newEvent.notes}
                  onChange={(e) => setNewEvent({ ...newEvent, notes: e.target.value })}
                  placeholder="Goals, agenda, or prerequisites"
                  className="w-full px-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-white placeholder-slate-500 focus:outline-none"
                ></textarea>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold shadow-md"
                >
                  Save Time Block
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Daily Review & Next-Day Planning Workflow Modal */}
      {isReviewOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
          <div
            className="w-full max-w-lg rounded-3xl bg-[#0f172a] border border-[#23314d] shadow-2xl p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <RotateCcw className="w-4 h-4 text-indigo-400" />
              Daily Review & Next-Day Planning
            </h3>
            <p className="text-xs text-slate-400">
              Review today's achievements and lock in tomorrow's top 3 engineering priorities.
            </p>

            <div className="p-4 rounded-2xl bg-[#131b2e] border border-[#202b43] space-y-3 text-xs">
              <div className="flex items-center justify-between text-slate-300">
                <span>Completed Time Blocks:</span>
                <span className="font-bold text-emerald-400 font-mono">
                  {events.filter((e) => e.status === 'completed').length} / {events.length}
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-300">
                <span>Total Focus Logged:</span>
                <span className="font-bold text-indigo-400 font-mono">2h 15m</span>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <label className="block text-slate-300 font-semibold">Tomorrow's Core Priority:</label>
              <input
                type="text"
                placeholder="e.g. Finish API integration tests & deploy staging"
                className="w-full px-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-white placeholder-slate-500 focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-3">
              <button
                onClick={() => setReviewOpen(false)}
                className="px-4 py-2 text-xs text-slate-400 hover:text-white"
              >
                Close
              </button>
              <button
                onClick={() => {
                  addToast('Daily review completed! Tomorrow is primed for success.', 'success');
                  setReviewOpen(false);
                }}
                className="px-4 py-2 text-xs rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold shadow-md"
              >
                Complete Daily Review
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
