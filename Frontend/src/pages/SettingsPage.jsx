import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import {
  Settings,
  User,
  Clock,
  Globe,
  Sparkles,
  Shield,
  Save,
  RotateCcw,
  Sun,
  Moon,
  Laptop,
} from 'lucide-react';

export const SettingsPage = () => {
  const { user, setUser, addToast, theme, toggleTheme, triggerRefresh } = useApp();

  const [name, setName] = useState(user?.name || 'Rahul Sharma');
  const [role, setRole] = useState(user?.role || 'Backend Developer');
  const [timezone, setTimezone] = useState(user?.timezone || 'Asia/Kolkata');
  const [workStart, setWorkStart] = useState(user?.workingHours?.start || '09:00');
  const [workEnd, setWorkEnd] = useState(user?.workingHours?.end || '21:00');
  const [pomodoroWork, setPomodoroWork] = useState(user?.pomodoroSettings?.workDuration || 25);
  const [shortBreak, setShortBreak] = useState(user?.pomodoroSettings?.shortBreak || 5);
  const [longBreak, setLongBreak] = useState(user?.pomodoroSettings?.longBreak || 15);
  const [aiApiKey, setAiApiKey] = useState(user?.aiConfig?.apiKey || '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || 'Rahul Sharma');
      setRole(user.role || 'Backend Developer');
      setTimezone(user.timezone || 'Asia/Kolkata');
      if (user.workingHours) {
        setWorkStart(user.workingHours.start || '09:00');
        setWorkEnd(user.workingHours.end || '21:00');
      }
      if (user.pomodoroSettings) {
        setPomodoroWork(user.pomodoroSettings.workDuration || 25);
        setShortBreak(user.pomodoroSettings.shortBreak || 5);
        setLongBreak(user.pomodoroSettings.longBreak || 15);
      }
      if (user.aiConfig?.apiKey !== undefined) {
        setAiApiKey(user.aiConfig.apiKey || '');
      }
    }
  }, [user]);

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name,
        role,
        timezone,
        workingHours: { start: workStart, end: workEnd },
        pomodoroSettings: {
          workDuration: Number(pomodoroWork),
          shortBreak: Number(shortBreak),
          longBreak: Number(longBreak),
        },
        aiConfig: { apiKey: aiApiKey },
      };

      const res = await api.auth.updateProfile(payload);
      if (res?.user) {
        setUser(res.user);
        addToast('Settings updated successfully!', 'success');
        triggerRefresh();
      }
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleResetDemo = async () => {
    if (!window.confirm('Reset workspace to Rahul Sharma default template?')) return;
    try {
      const res = await api.auth.demoLogin();
      if (res?.user) {
        setUser(res.user);
        addToast('Workspace restored to default seed state', 'success');
        triggerRefresh();
      }
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-200 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
          <Settings className="w-6 h-6 text-indigo-400" />
          Workspace Settings
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Customize your developer identity, availability hours, Pomodoro timer rules, and AI integration.
        </p>
      </div>

      <form onSubmit={handleSaveSettings} className="space-y-6 text-xs">
        {/* Profile Card */}
        <div className="p-6 rounded-3xl bg-[#111828] border border-[#1e273d] shadow-xl space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <User className="w-4 h-4 text-indigo-400" />
            Developer Profile
          </h3>

          <div className="flex items-center gap-4">
            <img
              src={user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
              alt={name}
              className="w-16 h-16 rounded-2xl object-cover ring-2 ring-indigo-500/40 shadow-lg"
            />
            <div>
              <p className="text-sm font-bold text-white">{name}</p>
              <p className="text-xs text-slate-400">{role}</p>
              <p className="text-[11px] text-slate-500 font-mono mt-0.5">{user?.email || 'rahul@devflow.local'}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Developer Role</label>
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* Availability & Timezone */}
        <div className="p-6 rounded-3xl bg-[#111828] border border-[#1e273d] shadow-xl space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Clock className="w-4 h-4 text-indigo-400" />
            Availability & Working Hours
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Day Start Time</label>
              <input
                type="time"
                value={workStart}
                onChange={(e) => setWorkStart(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Day End Time</label>
              <input
                type="time"
                value={workEnd}
                onChange={(e) => setWorkEnd(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Timezone</label>
              <select
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-slate-200 focus:outline-none"
              >
                <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                <option value="UTC">UTC (Universal)</option>
                <option value="America/New_York">America/New_York (EST)</option>
                <option value="Europe/London">Europe/London (GMT)</option>
                <option value="America/Los_Angeles">America/Los_Angeles (PST)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Pomodoro Timer Defaults */}
        <div className="p-6 rounded-3xl bg-[#111828] border border-[#1e273d] shadow-xl space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-500" />
            Pomodoro Defaults (Minutes)
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Focus Session</label>
              <input
                type="number"
                min="1"
                max="120"
                value={pomodoroWork}
                onChange={(e) => setPomodoroWork(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Short Break</label>
              <input
                type="number"
                min="1"
                max="30"
                value={shortBreak}
                onChange={(e) => setShortBreak(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Long Break</label>
              <input
                type="number"
                min="1"
                max="60"
                value={longBreak}
                onChange={(e) => setLongBreak(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-white focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* AI API Configuration */}
        <div className="p-6 rounded-3xl bg-[#111828] border border-[#1e273d] shadow-xl space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            AI Daily Planner Configuration (Optional)
          </h3>
          <p className="text-xs text-slate-400">
            DevFlow includes smart heuristic optimization out of the box. Add an optional API key below
            if you wish to connect custom Gemini / OpenAI endpoints. Your API key is stored safely on the server
            and is never exposed in client bundles.
          </p>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">AI API Key</label>
            <input
              type="password"
              value={aiApiKey}
              onChange={(e) => setAiApiKey(e.target.value)}
              placeholder="AIzaSy... or sk-..."
              className="w-full px-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-white placeholder-slate-600 focus:outline-none"
            />
          </div>
        </div>

        {/* Theme & Demo Data Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
          <button
            type="button"
            onClick={handleResetDemo}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#151f33] hover:bg-slate-800 border border-slate-700 text-slate-300 font-semibold transition-colors"
          >
            <RotateCcw className="w-4 h-4 text-indigo-400" />
            <span>Reset Demo Template</span>
          </button>

          <button
            type="submit"
            disabled={saving}
            className="flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold shadow-lg shadow-indigo-500/25 transition-all"
          >
            <Save className="w-4 h-4" />
            <span>Save Changes</span>
          </button>
        </div>
      </form>
    </div>
  );
};
