import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import {
  Layers,
  Plus,
  BookOpen,
  CheckCircle2,
  Clock,
  Sparkles,
  ChevronDown,
  ChevronUp,
  FileCode,
  Calendar,
} from 'lucide-react';

export const RoadmapsPage = () => {
  const { addToast, triggerRefresh, refreshKey } = useApp();

  const [roadmaps, setRoadmaps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRoadmap, setSelectedRoadmap] = useState(null);
  const [isCreateOpen, setCreateOpen] = useState(false);
  const [newRoadmap, setNewRoadmap] = useState({
    title: '',
    category: 'Backend',
    description: '',
    color: '#3b82f6',
  });

  const fetchRoadmaps = async () => {
    setLoading(true);
    try {
      const res = await api.roadmaps.getRoadmaps();
      if (res?.roadmaps) {
        setRoadmaps(res.roadmaps);
        if (!selectedRoadmap && res.roadmaps.length > 0) {
          setSelectedRoadmap(res.roadmaps[0]);
        } else if (selectedRoadmap) {
          const updated = res.roadmaps.find((r) => r._id === selectedRoadmap._id);
          if (updated) setSelectedRoadmap(updated);
        }
      }
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoadmaps();
  }, [refreshKey]);

  const handleCreateRoadmap = async (e) => {
    e.preventDefault();
    if (!newRoadmap.title.trim()) return;

    try {
      await api.roadmaps.createRoadmap({
        ...newRoadmap,
        topics: [
          { title: 'Core Architecture & Fundamentals', status: 'In Progress' },
          { title: 'Hands-on Production Implementation', status: 'Not Started' },
        ],
      });
      addToast('Learning roadmap created!', 'success');
      setCreateOpen(false);
      setNewRoadmap({ title: '', category: 'Backend', description: '', color: '#3b82f6' });
      fetchRoadmaps();
      triggerRefresh();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleUpdateTopicStatus = async (topicId, newStatus) => {
    if (!selectedRoadmap) return;
    const updatedTopics = selectedRoadmap.topics.map((t) =>
      t._id === topicId ? { ...t, status: newStatus } : t
    );

    try {
      await api.roadmaps.updateRoadmap(selectedRoadmap._id, { topics: updatedTopics });
      addToast(`Topic marked as ${newStatus}`, 'info');
      fetchRoadmaps();
      triggerRefresh();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
            <Layers className="w-6 h-6 text-indigo-400" />
            Learning Roadmaps
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Track and master modern developer stacks with topic revisions and note taking.
          </p>
        </div>

        <button
          onClick={() => setCreateOpen(true)}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-500/20 transition-all flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>New Roadmap</span>
        </button>
      </div>

      {/* Roadmaps Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {roadmaps.map((rm) => {
          const isSelected = selectedRoadmap?._id === rm._id;

          return (
            <div
              key={rm._id}
              onClick={() => setSelectedRoadmap(rm)}
              className={`p-5 rounded-3xl border transition-all cursor-pointer space-y-3.5 shadow-lg ${
                isSelected
                  ? 'bg-[#151f35] border-indigo-500/60 ring-2 ring-indigo-500/30'
                  : 'bg-[#111828] border-[#1e273d] hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                  {rm.category}
                </span>
                <span className="font-mono text-xs font-bold text-indigo-300">
                  {rm.stats?.progressPercentage ?? 40}%
                </span>
              </div>

              <div>
                <h3 className="text-sm font-bold text-white">{rm.title}</h3>
                <p className="text-xs text-slate-400 mt-0.5 line-clamp-2">{rm.description}</p>
              </div>

              {/* Progress Bar */}
              <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-500"
                  style={{ width: `${rm.stats?.progressPercentage ?? 40}%` }}
                ></div>
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
                <span>{rm.topics?.length || 0} Topics</span>
                <span>{rm.stats?.masteredTopics || 0} Mastered</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Roadmap Topics Breakdown */}
      {selectedRoadmap && (
        <div className="p-6 rounded-3xl bg-[#111828] border border-[#1e273d] shadow-xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
            <div>
              <h2 className="text-xl font-bold text-white">{selectedRoadmap.title}</h2>
              <p className="text-xs text-slate-400 mt-1">{selectedRoadmap.description}</p>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono font-bold text-indigo-300 bg-indigo-500/10 px-3 py-1.5 rounded-xl border border-indigo-500/20">
              <span>Overall Progress: {selectedRoadmap.stats?.progressPercentage ?? 40}%</span>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">
              Topic Checklist ({selectedRoadmap.topics?.length || 0})
            </h4>

            <div className="space-y-3">
              {selectedRoadmap.topics?.map((topic) => {
                const isMastered = topic.status === 'Mastered';
                const isInProgress = topic.status === 'In Progress';

                return (
                  <div
                    key={topic._id}
                    className="p-4 rounded-2xl bg-[#141d31] border border-[#202b43] space-y-2 text-xs"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <span
                          className={`w-3.5 h-3.5 rounded-full flex items-center justify-center border text-[9px] ${
                            isMastered
                              ? 'bg-emerald-500 border-emerald-400 text-white font-bold'
                              : isInProgress
                              ? 'bg-indigo-500/30 border-indigo-500'
                              : 'border-slate-600'
                          }`}
                        >
                          {isMastered && '✓'}
                        </span>
                        <span
                          className={`font-semibold ${
                            isMastered ? 'text-slate-300 line-through' : 'text-white'
                          }`}
                        >
                          {topic.title}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <select
                          value={topic.status}
                          onChange={(e) => handleUpdateTopicStatus(topic._id, e.target.value)}
                          className="px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 text-xs focus:outline-none"
                        >
                          <option value="Not Started">Not Started</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Mastered">Mastered</option>
                        </select>
                      </div>
                    </div>

                    {topic.notes && (
                      <p className="text-[11px] text-slate-400 pl-6">{topic.notes}</p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Create Roadmap Modal */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
          <div
            className="w-full max-w-md rounded-3xl bg-[#0f172a] border border-[#23314d] shadow-2xl p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-bold text-white">Create Custom Learning Roadmap</h3>

            <form onSubmit={handleCreateRoadmap} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Roadmap Title</label>
                <input
                  type="text"
                  required
                  value={newRoadmap.title}
                  onChange={(e) => setNewRoadmap({ ...newRoadmap, title: e.target.value })}
                  placeholder="e.g. Distributed Systems & Kafka"
                  className="w-full px-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-white placeholder-slate-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Category</label>
                <input
                  type="text"
                  value={newRoadmap.category}
                  onChange={(e) => setNewRoadmap({ ...newRoadmap, category: e.target.value })}
                  placeholder="e.g. Backend Architecture"
                  className="w-full px-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-white placeholder-slate-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Description</label>
                <textarea
                  rows="2"
                  value={newRoadmap.description}
                  onChange={(e) => setNewRoadmap({ ...newRoadmap, description: e.target.value })}
                  placeholder="Learning targets and objectives"
                  className="w-full px-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-white placeholder-slate-500 focus:outline-none"
                ></textarea>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold shadow-md"
                >
                  Create Roadmap
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
