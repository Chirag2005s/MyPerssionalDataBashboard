import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import {
  Sparkles,
  X,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Calendar,
  FileCheck,
  ArrowRight,
  Loader2,
} from 'lucide-react';

export const AiPlannerModal = () => {
  const { isAiModalOpen, setAiModalOpen, addToast, triggerRefresh } = useApp();
  const [activeTab, setActiveTab] = useState('plan'); // 'plan' | 'summary'
  const [loading, setLoading] = useState(false);
  const [planResult, setPlanResult] = useState(null);
  const [summaryResult, setSummaryResult] = useState(null);
  const [applying, setApplying] = useState(false);

  if (!isAiModalOpen) return null;

  const handleGeneratePlan = async () => {
    setLoading(true);
    try {
      const res = await api.ai.planDay({
        date: new Date().toISOString().split('T')[0],
      });
      setPlanResult(res);
      addToast('AI Daily Schedule suggestions ready for review', 'info');
    } catch (err) {
      addToast(err.message || 'Failed to generate AI plan', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateSummary = async () => {
    setLoading(true);
    try {
      const res = await api.ai.summarizeDay({
        date: new Date().toISOString().split('T')[0],
      });
      setSummaryResult(res.summary);
      addToast('End-of-day retrospective generated', 'info');
    } catch (err) {
      addToast(err.message || 'Failed to generate summary', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleApplySchedule = async () => {
    if (!planResult?.suggestedSchedule?.length) return;
    setApplying(true);
    const today = new Date().toISOString().split('T')[0];

    try {
      // Add each proposed block cleanly to the schedule
      for (const item of planResult.suggestedSchedule) {
        await api.schedule.createEvent({
          title: item.title,
          category: item.category,
          startTime: item.startTime,
          endTime: item.endTime,
          date: today,
          notes: item.reason || '',
        });
      }
      addToast('Successfully applied approved AI schedule blocks to My Day!', 'success');
      triggerRefresh();
      setAiModalOpen(false);
    } catch (err) {
      addToast('Error applying schedule: ' + err.message, 'error');
    } finally {
      setApplying(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="w-full max-w-2xl rounded-3xl bg-[#0f172a] border border-[#23314d] shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-[#121c32]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/25">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                DevFlow AI Daily Planner
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  Assistant
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Cognitive time-blocking & retrospective analysis
              </p>
            </div>
          </div>
          <button
            onClick={() => setAiModalOpen(false)}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Toggle */}
        <div className="flex border-b border-slate-800 bg-[#0d1424] px-6 pt-3">
          <button
            onClick={() => setActiveTab('plan')}
            className={`pb-3 px-4 text-xs font-semibold border-b-2 transition-all ${
              activeTab === 'plan'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Schedule Optimizer
          </button>
          <button
            onClick={() => setActiveTab('summary')}
            className={`pb-3 px-4 text-xs font-semibold border-b-2 transition-all ${
              activeTab === 'summary'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Daily Retrospective
          </button>
        </div>

        {/* Body Content */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {activeTab === 'plan' && (
            <div className="space-y-4">
              {!planResult && !loading && (
                <div className="text-center py-8 px-4 rounded-2xl bg-[#131c30] border border-[#1e2a44]">
                  <Sparkles className="w-10 h-10 text-indigo-400 mx-auto mb-3 animate-pulse" />
                  <h4 className="text-sm font-semibold text-white">Generate Your Smart Daily Schedule</h4>
                  <p className="text-xs text-slate-400 max-w-md mx-auto mt-1 mb-5">
                    Analyzes your pending tasks, priority levels, estimated durations, and generates
                    optimized time blocks with intentional breaks.
                  </p>
                  <button
                    onClick={handleGeneratePlan}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-500/25 transition-all flex items-center gap-2 mx-auto"
                  >
                    <Sparkles className="w-4 h-4" />
                    Analyze & Propose Schedule
                  </button>
                </div>
              )}

              {loading && (
                <div className="text-center py-12">
                  <Loader2 className="w-8 h-8 text-indigo-500 animate-spin mx-auto mb-3" />
                  <p className="text-sm font-medium text-white">Analyzing tasks & calendar conflicts...</p>
                  <p className="text-xs text-slate-400 mt-1">Balancing deep-work and break cycles</p>
                </div>
              )}

              {planResult && !loading && (
                <div className="space-y-4 animate-in fade-in duration-200">
                  {/* Notice Alert */}
                  <div className="p-3.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-xs text-indigo-300 flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                    <span>{planResult.aiNotice}</span>
                  </div>

                  {/* Suggestions / Conflict Alerts */}
                  {planResult.suggestions?.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                        Insights & Conflicts
                      </p>
                      {planResult.suggestions.map((s, idx) => (
                        <div
                          key={idx}
                          className={`p-3 rounded-xl border text-xs flex items-start gap-2.5 ${
                            s.type === 'conflict'
                              ? 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                              : 'bg-slate-800/60 border-slate-700/60 text-slate-300'
                          }`}
                        >
                          {s.type === 'conflict' ? (
                            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                          ) : (
                            <Sparkles className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                          )}
                          <span>{s.text}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Proposed Schedule Blocks */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                        Proposed Time Blocks
                      </p>
                      <span className="text-[11px] text-slate-400">
                        {planResult.suggestedSchedule.length} blocks planned
                      </span>
                    </div>

                    <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                      {planResult.suggestedSchedule.map((b, idx) => (
                        <div
                          key={idx}
                          className="p-3 rounded-xl bg-[#131b2e] border border-[#202b43] flex items-center justify-between text-xs"
                        >
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-white">{b.title}</span>
                              <span className="px-2 py-0.5 rounded-full text-[10px] bg-slate-800 text-slate-300">
                                {b.category}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-400">{b.reason}</p>
                          </div>
                          <div className="flex items-center gap-1.5 font-mono text-indigo-300 text-xs font-semibold px-2.5 py-1 rounded-lg bg-indigo-500/10 border border-indigo-500/20 shrink-0">
                            <Clock className="w-3.5 h-3.5" />
                            <span>
                              {b.startTime} - {b.endTime}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'summary' && (
            <div className="space-y-4">
              {!summaryResult && !loading && (
                <div className="text-center py-8 px-4 rounded-2xl bg-[#131c30] border border-[#1e2a44]">
                  <FileCheck className="w-10 h-10 text-emerald-400 mx-auto mb-3" />
                  <h4 className="text-sm font-semibold text-white">Generate End-of-Day Retrospective</h4>
                  <p className="text-xs text-slate-400 max-w-md mx-auto mt-1 mb-5">
                    Synthesizes your completed time blocks, tasks delivered, velocity, and key takeaways
                    for tomorrow's planning.
                  </p>
                  <button
                    onClick={handleGenerateSummary}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-semibold shadow-lg shadow-emerald-500/25 transition-all flex items-center gap-2 mx-auto"
                  >
                    <FileCheck className="w-4 h-4" />
                    Generate Retrospective
                  </button>
                </div>
              )}

              {loading && (
                <div className="text-center py-12">
                  <Loader2 className="w-8 h-8 text-emerald-500 animate-spin mx-auto mb-3" />
                  <p className="text-sm font-medium text-white">Synthesizing productivity metrics...</p>
                </div>
              )}

              {summaryResult && !loading && (
                <div className="space-y-4 animate-in fade-in duration-200 text-xs">
                  <div className="grid grid-cols-3 gap-3">
                    <div className="p-3 rounded-xl bg-[#131c30] border border-[#202b43] text-center">
                      <p className="text-[10px] text-slate-400">Planned Blocks</p>
                      <p className="text-lg font-bold text-white mt-1">{summaryResult.totalPlanned}</p>
                    </div>
                    <div className="p-3 rounded-xl bg-[#131c30] border border-[#202b43] text-center">
                      <p className="text-[10px] text-slate-400">Completed</p>
                      <p className="text-lg font-bold text-emerald-400 mt-1">
                        {summaryResult.completedCount}
                      </p>
                    </div>
                    <div className="p-3 rounded-xl bg-[#131c30] border border-[#202b43] text-center">
                      <p className="text-[10px] text-slate-400">Tasks Delivered</p>
                      <p className="text-lg font-bold text-indigo-400 mt-1">
                        {summaryResult.tasksDoneTodayCount}
                      </p>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-[#131c30] border border-[#202b43] text-slate-300 leading-relaxed whitespace-pre-line">
                    {summaryResult.summaryText}
                  </div>

                  {summaryResult.nextDayActionItems?.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                        Action Items for Tomorrow
                      </p>
                      {summaryResult.nextDayActionItems.map((item, idx) => (
                        <div
                          key={idx}
                          className="p-2.5 rounded-xl bg-slate-800/40 border border-slate-700/50 flex items-center gap-2 text-slate-200"
                        >
                          <ArrowRight className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-800 bg-[#0e1526]">
          <span className="text-[11px] text-slate-400">
            {activeTab === 'plan' ? 'Changes require your explicit approval.' : 'End-of-day summary'}
          </span>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setAiModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold rounded-xl text-slate-400 hover:text-white transition-colors"
            >
              Close
            </button>
            {activeTab === 'plan' && planResult && (
              <button
                onClick={handleApplySchedule}
                disabled={applying}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-lg shadow-indigo-500/25 transition-all flex items-center gap-1.5"
              >
                {applying ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                Apply AI Suggestions
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
