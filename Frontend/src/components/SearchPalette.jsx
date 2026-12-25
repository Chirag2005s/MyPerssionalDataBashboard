import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import {
  Search,
  X,
  CheckSquare,
  FolderGit2,
  FileText,
  CalendarDays,
  Layers,
  ArrowRight,
} from 'lucide-react';

export const SearchPalette = () => {
  const { isSearchOpen, setSearchOpen, setCurrentPage } = useApp();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState({ tasks: [], projects: [], notes: [] });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isSearchOpen) {
      setQuery('');
      setResults({ tasks: [], projects: [], notes: [] });
      return;
    }

    const timer = setTimeout(async () => {
      if (query.trim().length > 1) {
        setLoading(true);
        try {
          const [tRes, pRes, nRes] = await Promise.all([
            api.tasks.getTasks({ search: query, limit: 5 }),
            api.projects.getProjects(),
            api.notes.getNotes({ search: query, limit: 5 }),
          ]);

          const filteredProjects = (pRes.projects || []).filter(
            (p) =>
              p.name.toLowerCase().includes(query.toLowerCase()) ||
              p.description.toLowerCase().includes(query.toLowerCase())
          );

          setResults({
            tasks: tRes.tasks || [],
            projects: filteredProjects,
            notes: nRes.notes || [],
          });
        } catch (e) {
          // ignore
        } finally {
          setLoading(false);
        }
      } else {
        setResults({ tasks: [], projects: [], notes: [] });
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [query, isSearchOpen]);

  useEffect(() => {
    if (!isSearchOpen) return;
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isSearchOpen, setSearchOpen]);

  if (!isSearchOpen) return null;

  const navigateTo = (page) => {
    setCurrentPage(page);
    setSearchOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-24 px-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div
        className="w-full max-w-2xl rounded-2xl bg-[#0f1627] border border-[#232e47] shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="flex items-center px-4 py-3.5 border-b border-slate-800 gap-3">
          <Search className="w-5 h-5 text-indigo-400" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a command or search tasks, projects, notes..."
            className="w-full bg-transparent text-sm text-white placeholder-slate-400 outline-none"
          />
          <button
            onClick={() => setSearchOpen(false)}
            className="p-1 rounded-md text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results / Navigation Shortcuts */}
        <div className="max-h-96 overflow-y-auto p-3 space-y-4 text-xs">
          {query.trim().length === 0 && (
            <div>
              <p className="px-2 pb-2 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Quick Navigation
              </p>
              <div className="space-y-1">
                {[
                  { page: 'dashboard', label: 'Overview Dashboard', icon: CalendarDays },
                  { page: 'my-day', label: 'My Day Planner', icon: CalendarDays },
                  { page: 'tasks', label: 'Task Manager (Kanban & List)', icon: CheckSquare },
                  { page: 'projects', label: 'Developer Projects', icon: FolderGit2 },
                  { page: 'focus', label: 'Focus Timer (Pomodoro)', icon: Layers },
                  { page: 'roadmaps', label: 'Learning Roadmaps', icon: Layers },
                  { page: 'notes', label: 'Developer Notes', icon: FileText },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.page}
                      onClick={() => navigateTo(item.page)}
                      className="w-full flex items-center justify-between p-2.5 rounded-xl text-slate-300 hover:bg-indigo-600/20 hover:text-white transition-colors text-left"
                    >
                      <div className="flex items-center gap-2.5">
                        <Icon className="w-4 h-4 text-indigo-400" />
                        <span>{item.label}</span>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Tasks Results */}
          {results.tasks.length > 0 && (
            <div>
              <p className="px-2 pb-2 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Tasks ({results.tasks.length})
              </p>
              <div className="space-y-1">
                {results.tasks.map((task) => (
                  <button
                    key={task._id}
                    onClick={() => navigateTo('tasks')}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl text-slate-200 hover:bg-slate-800/60 transition-colors text-left"
                  >
                    <div className="flex items-center gap-2.5">
                      <CheckSquare className="w-4 h-4 text-emerald-400" />
                      <span className="font-medium text-white">{task.title}</span>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-800 text-slate-300">
                      {task.priority}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Projects Results */}
          {results.projects.length > 0 && (
            <div>
              <p className="px-2 pb-2 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Projects ({results.projects.length})
              </p>
              <div className="space-y-1">
                {results.projects.map((proj) => (
                  <button
                    key={proj._id}
                    onClick={() => navigateTo('projects')}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl text-slate-200 hover:bg-slate-800/60 transition-colors text-left"
                  >
                    <div className="flex items-center gap-2.5">
                      <FolderGit2 className="w-4 h-4 text-purple-400" />
                      <span className="font-medium text-white">{proj.name}</span>
                    </div>
                    <span className="text-[10px] text-slate-400">{proj.status}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Notes Results */}
          {results.notes.length > 0 && (
            <div>
              <p className="px-2 pb-2 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Notes ({results.notes.length})
              </p>
              <div className="space-y-1">
                {results.notes.map((n) => (
                  <button
                    key={n._id}
                    onClick={() => navigateTo('notes')}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl text-slate-200 hover:bg-slate-800/60 transition-colors text-left"
                  >
                    <div className="flex items-center gap-2.5">
                      <FileText className="w-4 h-4 text-amber-400" />
                      <span className="font-medium text-white">{n.title}</span>
                    </div>
                    <span className="text-[10px] text-slate-400">{n.category}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {query.trim().length > 1 &&
            !loading &&
            results.tasks.length === 0 &&
            results.projects.length === 0 &&
            results.notes.length === 0 && (
              <p className="text-center py-6 text-slate-400">No matching results found for "{query}"</p>
            )}
        </div>

        {/* Footer shortcuts */}
        <div className="px-4 py-2 border-t border-slate-800/80 bg-[#0c1220] flex items-center justify-between text-[11px] text-slate-400">
          <div className="flex items-center gap-2">
            <span>Press</span>
            <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">ESC</kbd>
            <span>to close</span>
          </div>
          <span>DevFlow Quick Search</span>
        </div>
      </div>
    </div>
  );
};
