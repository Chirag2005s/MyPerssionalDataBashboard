import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import {
  Bell,
  CheckCircle2,
  Clock,
  AlertCircle,
  Flame,
  Info,
  Trash2,
  CheckCheck,
} from 'lucide-react';

export const NotificationsPage = () => {
  const { addToast, triggerRefresh, refreshKey, setCurrentPage } = useApp();

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // 'all' | 'unread'

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const res = await api.notifications.getNotifications();
      if (res?.notifications) {
        setNotifications(res.notifications);
        setUnreadCount(res.unreadCount || 0);
      }
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, [refreshKey]);

  const handleMarkAsRead = async (id) => {
    try {
      await api.notifications.markAsRead(id);
      addToast('Marked as read', 'info');
      fetchNotifications();
      triggerRefresh();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await api.notifications.markAllAsRead();
      addToast('All notifications marked as read', 'success');
      fetchNotifications();
      triggerRefresh();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleClearAll = async () => {
    if (!window.confirm('Clear all notifications?')) return;
    try {
      await api.notifications.clearNotifications();
      addToast('Notifications cleared', 'info');
      fetchNotifications();
      triggerRefresh();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const filteredNotifs =
    filter === 'unread' ? notifications.filter((n) => !n.isRead) : notifications;

  const getTypeIcon = (type) => {
    switch (type) {
      case 'deadline':
        return <AlertCircle className="w-4 h-4 text-rose-400" />;
      case 'reminder':
        return <Clock className="w-4 h-4 text-blue-400" />;
      case 'streak':
        return <Flame className="w-4 h-4 text-amber-500" />;
      default:
        return <Info className="w-4 h-4 text-indigo-400" />;
    }
  };

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
            <Bell className="w-6 h-6 text-indigo-400" />
            Notifications
            {unreadCount > 0 && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-500 text-white">
                {unreadCount} Unread
              </span>
            )}
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            System alerts, deadline warnings, and Pomodoro streak milestones.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto text-xs font-semibold">
          <button
            onClick={handleMarkAllAsRead}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#131b2e] hover:bg-[#19243e] border border-[#212c44] text-slate-300 transition-colors"
          >
            <CheckCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Mark All Read</span>
          </button>

          <button
            onClick={handleClearAll}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear All</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 text-xs">
        <button
          onClick={() => setFilter('all')}
          className={`px-3 py-1.5 rounded-xl font-semibold transition-all ${
            filter === 'all'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'bg-[#131b2e] text-slate-400 hover:text-white'
          }`}
        >
          All ({notifications.length})
        </button>
        <button
          onClick={() => setFilter('unread')}
          className={`px-3 py-1.5 rounded-xl font-semibold transition-all ${
            filter === 'unread'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'bg-[#131b2e] text-slate-400 hover:text-white'
          }`}
        >
          Unread ({unreadCount})
        </button>
      </div>

      {/* Notifications List */}
      <div className="p-6 rounded-3xl bg-[#111828] border border-[#1e273d] shadow-xl space-y-3">
        {filteredNotifs.length === 0 ? (
          <div className="text-center py-12 text-slate-500 text-xs">
            No notifications to display.
          </div>
        ) : (
          filteredNotifs.map((notif) => (
            <div
              key={notif._id}
              className={`p-4 rounded-2xl border transition-all flex items-start justify-between gap-4 text-xs ${
                notif.isRead
                  ? 'bg-[#131b2e]/40 border-slate-800/80 text-slate-400'
                  : 'bg-[#141e33] border-indigo-500/30 text-white shadow-sm'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-xl bg-black/30 border border-white/5 shrink-0 mt-0.5">
                  {getTypeIcon(notif.type)}
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-white text-sm">{notif.title}</h4>
                    {!notif.isRead && (
                      <span className="w-2 h-2 rounded-full bg-indigo-400"></span>
                    )}
                  </div>
                  <p className="text-slate-300 leading-relaxed">{notif.message}</p>
                </div>
              </div>

              {!notif.isRead && (
                <button
                  onClick={() => handleMarkAsRead(notif._id)}
                  className="px-2.5 py-1 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 text-[11px] font-semibold shrink-0"
                >
                  Mark Read
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
