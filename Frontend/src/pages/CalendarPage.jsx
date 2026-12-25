import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  Plus,
  Layers,
  CheckCircle2,
} from 'lucide-react';

export const CalendarPage = () => {
  const { addToast, triggerRefresh, refreshKey } = useApp();
  const [today, setToday] = useState(() => new Date());
  const [currentDate, setCurrentDate] = useState(() => new Date()); // Real-time current month

  useEffect(() => {
    const timer = setInterval(() => {
      setToday(new Date());
    }, 60000);
    return () => clearInterval(timer);
  }, []);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const res = await api.schedule.getSchedule();
      if (res?.events) setEvents(res.events);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, [refreshKey]);

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
            <CalendarIcon className="w-6 h-6 text-indigo-400" />
            Calendar & Deadlines
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Monthly schedule overview, milestones, and release deadlines.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="flex items-center rounded-xl bg-[#131b2e] border border-[#212c44] p-1 text-xs">
            <button
              onClick={handlePrevMonth}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-3 font-semibold text-slate-200">
              {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
            </span>
            <button
              onClick={handleNextMonth}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Monthly Grid */}
      <div className="p-6 rounded-3xl bg-[#111828] border border-[#1e273d] shadow-xl space-y-4">
        {/* Days Header */}
        <div className="grid grid-cols-7 gap-2 text-center text-xs font-bold text-slate-400 uppercase tracking-wider pb-2 border-b border-slate-800">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
            <div key={day}>{day}</div>
          ))}
        </div>

        {/* Calendar Days */}
        <div className="grid grid-cols-7 gap-2">
          {(() => {
            const year = currentDate.getFullYear();
            const month = currentDate.getMonth();
            const firstDayOfMonth = new Date(year, month, 1).getDay(); // 0=Sun..6=Sat
            const startOffset = (firstDayOfMonth + 6) % 7; // Mon=0..Sun=6
            const daysInMonth = new Date(year, month + 1, 0).getDate();
            const daysInPrevMonth = new Date(year, month, 0).getDate();

            const cells = [];
            for (let i = startOffset - 1; i >= 0; i--) {
              cells.push({ dayNum: daysInPrevMonth - i, inMonth: false });
            }
            for (let day = 1; day <= daysInMonth; day++) {
              cells.push({ dayNum: day, inMonth: true });
            }
            const remaining = (7 - (cells.length % 7)) % 7;
            for (let nextDay = 1; nextDay <= remaining; nextDay++) {
              cells.push({ dayNum: nextDay, inMonth: false });
            }

            return cells.map((cell, idx) => {
              const { dayNum, inMonth } = cell;
              const isToday =
                inMonth &&
                year === today.getFullYear() &&
                month === today.getMonth() &&
                dayNum === today.getDate();

              return (
                <div
                  key={idx}
                  className={`min-h-[95px] p-2 rounded-2xl border transition-all flex flex-col justify-between ${
                    isToday
                      ? 'bg-indigo-600/10 border-indigo-500/50 ring-1 ring-indigo-500/40'
                      : inMonth
                      ? 'bg-[#141d31] border-[#202b43] hover:border-slate-700'
                      : 'bg-[#141d31]/40 border-[#202b43]/50 opacity-50'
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

                  {/* Event Tags inside Day cell */}
                  {isToday && (
                    <div className="space-y-1 mt-1">
                      <div className="px-1.5 py-0.5 rounded text-[10px] bg-blue-500/20 text-blue-300 font-semibold truncate border border-blue-500/30">
                        College (09:00)
                      </div>
                      <div className="px-1.5 py-0.5 rounded text-[10px] bg-emerald-500/20 text-emerald-300 font-semibold truncate border border-emerald-500/30">
                        Backend Dev
                      </div>
                    </div>
                  )}

                  {inMonth && dayNum === 21 && (
                    <div className="px-1.5 py-0.5 rounded text-[10px] bg-purple-500/20 text-purple-300 font-semibold truncate">
                      TechJourney Sprint
                    </div>
                  )}
                </div>
              );
            });
          })()}
        </div>
      </div>
    </div>
  );
};
