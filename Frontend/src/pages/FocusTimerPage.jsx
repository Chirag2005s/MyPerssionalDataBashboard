import React, { useState, useEffect, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import confetti from 'canvas-confetti';
import {
  Timer,
  Play,
  Pause,
  RotateCcw,
  SkipForward,
  CheckCircle2,
  Flame,
  Clock,
  Sparkles,
  Volume2,
  VolumeX,
  Layers,
} from 'lucide-react';

export const FocusTimerPage = () => {
  const { addToast, triggerRefresh, refreshKey, activeFocusTask, setActiveFocusTask } = useApp();

  // Timer Modes
  const modes = [
    { id: 'pomodoro', label: 'Pomodoro', duration: 25 },
    { id: 'short_break', label: 'Short Break', duration: 5 },
    { id: 'long_break', label: 'Long Break', duration: 15 },
    { id: 'deep_work', label: 'Deep Work', duration: 50 },
  ];

  const [activeMode, setActiveMode] = useState(modes[0]);
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Stats from backend
  const [stats, setStats] = useState({
    totalMinutesToday: 135,
    formattedToday: '2h 15m',
    pomodoroCount: 4,
    completedCount: 3,
    currentStreak: 5,
  });

  const [history, setHistory] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [selectedTaskId, setSelectedTaskId] = useState(activeFocusTask?._id || '');

  // Sound chime synthesizer using Web Audio API
  const playChime = useCallback(() => {
    if (!soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
      osc.frequency.setValueAtTime(880, ctx.currentTime + 0.15); // A5

      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.8);
    } catch (e) {
      // Audio autoplay policy
    }
  }, [soundEnabled]);

  // Fetch stats and tasks
  useEffect(() => {
    const fetchFocusData = async () => {
      try {
        const [statsRes, historyRes, tasksRes] = await Promise.all([
          api.focus.getFocusStats(),
          api.focus.getSessions({ limit: 10 }),
          api.tasks.getTasks({ status: 'Todo' }),
        ]);

        if (statsRes?.stats) setStats(statsRes.stats);
        if (historyRes?.sessions) setHistory(historyRes.sessions);
        if (tasksRes?.tasks) setTasks(tasksRes.tasks);
      } catch (err) {
        console.error(err);
      }
    };

    fetchFocusData();
  }, [refreshKey]);

  // Handle session complete
  const handleCompleteSession = useCallback(async () => {
    setIsRunning(false);
    playChime();

    // Celebration confetti
    try {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 },
      });
    } catch (e) {
      // ignore confetti failure
    }

    const selectedTask = tasks.find((t) => t._id === selectedTaskId);

    try {
      await api.focus.recordSession({
        taskId: selectedTaskId || null,
        taskTitle: selectedTask?.title || activeMode.label,
        durationMinutes: activeMode.duration,
        sessionType: activeMode.id,
      });

      addToast(`🎉 ${activeMode.label} session completed and recorded!`, 'success');
      triggerRefresh();
    } catch (err) {
      addToast(err.message, 'error');
    }

    // Reset to mode duration
    setTimeLeft(activeMode.duration * 60);
  }, [playChime, tasks, selectedTaskId, activeMode, addToast, triggerRefresh]);

  // Timer Tick
  useEffect(() => {
    let interval = null;
    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isRunning) {
      handleCompleteSession();
    }
    return () => clearInterval(interval);
  }, [isRunning, timeLeft, handleCompleteSession]);

  const handleModeChange = (mode) => {
    setActiveMode(mode);
    setIsRunning(false);
    setTimeLeft(mode.duration * 60);
  };

  const toggleTimer = () => {
    setIsRunning(!isRunning);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setTimeLeft(activeMode.duration * 60);
  };

  // Format time
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  // SVG Progress calculation
  const totalSeconds = activeMode.duration * 60;
  const progressPercent = ((totalSeconds - timeLeft) / totalSeconds) * 100;
  const strokeDashoffset = 283 - (283 * progressPercent) / 100;

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
            <Timer className="w-6 h-6 text-indigo-400" />
            Focus Timer & Pomodoro
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Achieve flow state with structured intervals and automated session logging.
          </p>
        </div>

        <button
          onClick={() => setSoundEnabled(!soundEnabled)}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all ${
            soundEnabled
              ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-300'
              : 'bg-slate-800 border-slate-700 text-slate-400'
          }`}
        >
          {soundEnabled ? <Volume2 className="w-4 h-4 text-indigo-400" /> : <VolumeX className="w-4 h-4" />}
          <span>{soundEnabled ? 'Chime Sound ON' : 'Chime Muted'}</span>
        </button>
      </div>

      {/* Main Focus Center Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Timer Ring (7 Cols) */}
        <div className="lg:col-span-7 p-8 rounded-3xl bg-[#111828] border border-[#1e273d] shadow-xl flex flex-col items-center justify-center space-y-6">
          {/* Mode Selector Tabs */}
          <div className="flex items-center gap-1.5 p-1.5 rounded-2xl bg-[#151f33] border border-slate-800 text-xs">
            {modes.map((mode) => (
              <button
                key={mode.id}
                onClick={() => handleModeChange(mode)}
                className={`px-4 py-2 rounded-xl font-semibold transition-all ${
                  activeMode.id === mode.id
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-indigo-500/30'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {mode.label} ({mode.duration}m)
              </button>
            ))}
          </div>

          {/* Task Link Selector */}
          <div className="w-full max-w-sm space-y-1 text-center">
            <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              Focusing On
            </label>
            <select
              value={selectedTaskId}
              onChange={(e) => setSelectedTaskId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#151f33] border border-slate-700/60 text-xs text-slate-200 focus:outline-none"
            >
              <option value="">General Deep Work</option>
              {tasks.map((t) => (
                <option key={t._id} value={t._id}>
                  {t.title} ({t.priority})
                </option>
              ))}
            </select>
          </div>

          {/* Circular Countdown Ring */}
          <div className="relative w-64 h-64 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="45"
                fill="transparent"
                stroke="#1e293b"
                strokeWidth="5"
              />
              <circle
                cx="50"
                cy="50"
                r="45"
                fill="transparent"
                stroke="url(#timerGradient)"
                strokeWidth="5"
                strokeDasharray="283"
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                className="transition-all duration-1000 ease-linear"
              />
              <defs>
                <linearGradient id="timerGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#3b82f6" />
                  <stop offset="100%" stopColor="#8b5cf6" />
                </linearGradient>
              </defs>
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center text-center space-y-1">
              <span className="text-4xl font-extrabold font-mono text-white tracking-tight">
                {formatTime(timeLeft)}
              </span>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/25">
                {isRunning ? 'Flow State Active' : 'Paused / Ready'}
              </span>
            </div>
          </div>

          {/* Controls: Play/Pause, Reset, Skip */}
          <div className="flex items-center gap-4 pt-2">
            <button
              onClick={resetTimer}
              className="p-3 rounded-2xl bg-[#151f33] hover:bg-slate-800 border border-slate-700 text-slate-400 hover:text-white transition-colors"
              title="Reset Timer"
            >
              <RotateCcw className="w-5 h-5" />
            </button>

            <button
              onClick={toggleTimer}
              className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-sm shadow-xl shadow-indigo-500/30 flex items-center gap-2 transition-all group"
            >
              {isRunning ? (
                <>
                  <Pause className="w-5 h-5 fill-white" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="w-5 h-5 fill-white group-hover:scale-110 transition-transform" />
                  <span>Start Focus</span>
                </>
              )}
            </button>

            <button
              onClick={handleCompleteSession}
              className="p-3 rounded-2xl bg-[#151f33] hover:bg-slate-800 border border-slate-700 text-slate-400 hover:text-emerald-400 transition-colors"
              title="Complete Session"
            >
              <SkipForward className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Right Stats & History (5 Cols) */}
        <div className="lg:col-span-5 space-y-5">
          {/* Today's Streak & Summary */}
          <div className="p-6 rounded-3xl bg-[#111828] border border-[#1e273d] shadow-xl space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Flame className="w-4 h-4 text-amber-500" />
              Focus Metrics
            </h3>

            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="p-4 rounded-2xl bg-[#141d31] border border-[#202b43]">
                <p className="text-[11px] text-slate-400">Total Focus Today</p>
                <p className="text-xl font-bold text-white mt-1 font-mono">{stats.formattedToday}</p>
              </div>

              <div className="p-4 rounded-2xl bg-[#141d31] border border-[#202b43]">
                <p className="text-[11px] text-slate-400">Current Streak</p>
                <p className="text-xl font-bold text-amber-400 mt-1 font-mono">
                  {stats.currentStreak} Days 🔥
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#141d31] border border-[#202b43]">
                <p className="text-[11px] text-slate-400">Sessions Logged</p>
                <p className="text-xl font-bold text-indigo-400 mt-1 font-mono">
                  {stats.pomodoroCount}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#141d31] border border-[#202b43]">
                <p className="text-[11px] text-slate-400">Completed Rate</p>
                <p className="text-xl font-bold text-emerald-400 mt-1 font-mono">100%</p>
              </div>
            </div>
          </div>

          {/* Recent Session History */}
          <div className="p-6 rounded-3xl bg-[#111828] border border-[#1e273d] shadow-xl space-y-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-indigo-400" />
              Recent Completed Sessions
            </h3>

            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {history.length === 0 ? (
                <div className="p-4 text-center text-xs text-slate-500">No session records yet</div>
              ) : (
                history.map((s, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-[#141d31] border border-[#202b43] flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      <div>
                        <p className="font-semibold text-white">{s.taskTitle}</p>
                        <p className="text-[10px] text-slate-400">{s.date}</p>
                      </div>
                    </div>
                    <span className="font-mono text-xs font-bold text-indigo-300">
                      {s.durationMinutes}m
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
