import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import {
  BarChart3,
  TrendingUp,
  Clock,
  CheckCircle2,
  Calendar,
  Layers,
  Flame,
  Award,
} from 'lucide-react';

export const AnalyticsPage = () => {
  const { addToast, refreshKey } = useApp();

  const [overview, setOverview] = useState(null);
  const [weekly, setWeekly] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      setLoading(true);
      try {
        const [overviewRes, weeklyRes] = await Promise.all([
          api.analytics.getOverviewStats(),
          api.analytics.getWeeklyAnalytics(),
        ]);
        if (overviewRes?.stats) setOverview(overviewRes.stats);
        if (weeklyRes?.weekly) setWeekly(weeklyRes.weekly);
      } catch (err) {
        addToast(err.message, 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, [refreshKey]);

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-200">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
          <BarChart3 className="w-6 h-6 text-indigo-400" />
          Productivity Analytics
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Quantitative engineering metrics calculated directly from your actual sessions and task records.
        </p>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-3xl bg-[#111828] border border-[#1e273d] shadow-lg space-y-2">
          <span className="text-xs font-semibold text-slate-400">Weekly Hours Logged</span>
          <h3 className="text-2xl font-bold text-white font-mono">{weekly?.totalWeeklyHours ?? 0}h</h3>
          <span className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> {weekly?.totalWeeklyHours > 0 ? 'Logged this week' : 'No hours logged'}
          </span>
        </div>

        <div className="p-5 rounded-3xl bg-[#111828] border border-[#1e273d] shadow-lg space-y-2">
          <span className="text-xs font-semibold text-slate-400">Average Daily Focus</span>
          <h3 className="text-2xl font-bold text-white font-mono">{weekly?.averageDailyHours ?? 0}h</h3>
          <span className="text-[11px] text-indigo-400 font-semibold">Based on weekly logs</span>
        </div>

        <div className="p-5 rounded-3xl bg-[#111828] border border-[#1e273d] shadow-lg space-y-2">
          <span className="text-xs font-semibold text-slate-400">Task Velocity</span>
          <h3 className="text-2xl font-bold text-emerald-400 font-mono">
            {overview?.completedTasks?.count ?? 0} Tasks
          </h3>
          <span className="text-[11px] text-slate-400">Closed in the current sprint</span>
        </div>

        <div className="p-5 rounded-3xl bg-[#111828] border border-[#1e273d] shadow-lg space-y-2">
          <span className="text-xs font-semibold text-slate-400">Focus Streak</span>
          <h3 className="text-2xl font-bold text-amber-400 font-mono">
            {overview?.focusToday?.streakDays ?? 0} Days
          </h3>
          <span className="text-[11px] text-amber-300/80">Current consecutive streak</span>
        </div>
      </div>

      {/* Weekly Hours Bar Chart Card */}
      <div className="p-6 rounded-3xl bg-[#111828] border border-[#1e273d] shadow-xl space-y-4">
        <h3 className="text-sm font-bold text-white">Daily Focus Distribution (Hours Logged)</h3>

        <div className="flex items-end justify-between gap-3 h-48 pt-6 px-4">
          {weekly?.days?.length > 0 ? (
            (() => {
              const maxHours = Math.max(...weekly.days.map((d) => d.hours || 0), 1);
              return weekly.days.map((item, idx) => {
                const isActive = idx === weekly.activeIndex;
                const heightPct = `${Math.round(((item.hours || 0) / maxHours) * 100)}%`;
                return (
                  <div key={idx} className="flex-1 flex flex-col items-center gap-2 group h-full justify-end">
                    <div className="w-full flex justify-center items-end h-36">
                      <div
                        style={{ height: heightPct }}
                        className={`w-full max-w-[36px] rounded-t-xl transition-all group-hover:scale-105 ${
                          isActive
                            ? 'bg-gradient-to-t from-blue-600 to-indigo-500 shadow-lg shadow-indigo-500/30'
                            : 'bg-indigo-600/70 hover:bg-indigo-500'
                        }`}
                      ></div>
                    </div>
                    <div className="text-center">
                      <p className="text-xs font-semibold text-slate-200">{item.day}</p>
                      <p className="text-[11px] text-slate-400 font-mono">{item.hours}h</p>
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

      {/* Category Time Distribution */}
      <div className="p-6 rounded-3xl bg-[#111828] border border-[#1e273d] shadow-xl space-y-4">
        <h3 className="text-sm font-bold text-white">Time Allocation by Category</h3>

        <div className="space-y-3">
          {weekly?.categoryDistribution?.length > 0 ? (
            weekly.categoryDistribution.map((cat, idx) => (
              <div key={idx} className="space-y-1.5 text-xs">
                <div className="flex items-center justify-between font-medium">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: cat.color }}
                    ></span>
                    <span className="text-slate-200">{cat.name}</span>
                  </div>
                  <div className="flex items-center gap-3 font-mono">
                    <span className="text-slate-400">{cat.hours}h</span>
                    <span className="font-bold text-white">{cat.percentage}%</span>
                  </div>
                </div>

                <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${cat.percentage}%`, backgroundColor: cat.color }}
                  ></div>
                </div>
              </div>
            ))
          ) : (
            <p className="text-xs text-slate-500 text-center py-4">
              No category data available.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
