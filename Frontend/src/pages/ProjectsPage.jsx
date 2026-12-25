import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import {
  FolderGit2,
  Plus,
  ExternalLink,
  GitBranch,
  CheckCircle2,
  AlertCircle,
  Clock,
  Layers,
  Bug,
  ListTodo,
  FileText,
  CheckSquare,
  ShieldAlert,
} from 'lucide-react';

export const ProjectsPage = () => {
  const { addToast, triggerRefresh, refreshKey, setCurrentPage } = useApp();

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState(null);

  // New Project Modal State
  const [isCreateOpen, setCreateOpen] = useState(false);
  const [newProject, setNewProject] = useState({
    name: '',
    description: '',
    status: 'In Progress',
    techStack: '',
    repoUrl: '',
    liveUrl: '',
  });

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const res = await api.projects.getProjects();
      if (res?.projects) {
        setProjects(res.projects);
        if (!selectedProject && res.projects.length > 0) {
          setSelectedProject(res.projects[0]);
        } else if (selectedProject) {
          const updated = res.projects.find((p) => p._id === selectedProject._id);
          if (updated) setSelectedProject(updated);
        }
      }
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, [refreshKey]);

  const handleCreateProject = async (e) => {
    e.preventDefault();
    if (!newProject.name.trim()) return;

    try {
      const payload = {
        ...newProject,
        techStack: newProject.techStack.split(',').map((s) => s.trim()).filter(Boolean),
      };

      await api.projects.createProject(payload);
      addToast('Project created successfully!', 'success');
      setCreateOpen(false);
      setNewProject({ name: '', description: '', status: 'In Progress', techStack: '', repoUrl: '', liveUrl: '' });
      fetchProjects();
      triggerRefresh();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-200">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
            <FolderGit2 className="w-6 h-6 text-indigo-400" />
            Developer Projects
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Track architecture, repository commits, milestone velocity, and release checklists.
          </p>
        </div>

        <button
          onClick={() => setCreateOpen(true)}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-500/20 transition-all flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>New Project</span>
        </button>
      </div>

      {/* Projects Grid Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {projects.map((proj) => {
          const isSelected = selectedProject?._id === proj._id;

          return (
            <div
              key={proj._id}
              onClick={() => setSelectedProject(proj)}
              className={`p-5 rounded-3xl border transition-all cursor-pointer space-y-4 shadow-lg ${
                isSelected
                  ? 'bg-[#151f35] border-indigo-500/60 ring-2 ring-indigo-500/30'
                  : 'bg-[#111828] border-[#1e273d] hover:border-slate-700'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-2xl flex items-center justify-center text-white font-bold text-sm shadow-md"
                    style={{ backgroundColor: proj.color || '#6366f1' }}
                  >
                    {proj.name.substring(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">{proj.name}</h3>
                    <p className="text-[11px] text-slate-400">{proj.status}</p>
                  </div>
                </div>
                <span className="font-mono text-xs font-bold text-indigo-300">
                  {proj.stats?.progressPercentage ?? 50}%
                </span>
              </div>

              <p className="text-xs text-slate-300 line-clamp-2">{proj.description}</p>

              {/* Progress Bar */}
              <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-500"
                  style={{ width: `${proj.stats?.progressPercentage ?? 50}%` }}
                ></div>
              </div>

              {/* Tech Stack Pills */}
              <div className="flex items-center gap-1.5 flex-wrap">
                {proj.techStack?.slice(0, 4).map((tech, i) => (
                  <span
                    key={i}
                    className="px-2 py-0.5 rounded-md text-[10px] font-mono bg-slate-800 text-slate-300"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Project Deep Dive Workspace */}
      {selectedProject && (
        <div className="p-6 rounded-3xl bg-[#111828] border border-[#1e273d] shadow-xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
            <div>
              <div className="flex items-center gap-3">
                <h2 className="text-xl font-bold text-white">{selectedProject.name}</h2>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                  {selectedProject.status}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">{selectedProject.description}</p>
            </div>

            <div className="flex items-center gap-2">
              {selectedProject.repoUrl && (
                <a
                  href={selectedProject.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#151f33] hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 transition-colors"
                >
                  <GitBranch className="w-3.5 h-3.5" />
                  <span>Repository</span>
                </a>
              )}
              {selectedProject.liveUrl && (
                <a
                  href={selectedProject.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/40 text-xs font-semibold text-indigo-300 transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Live URL</span>
                </a>
              )}
            </div>
          </div>

          {/* Project Tabs / Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Milestones Column */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                  <CheckSquare className="w-4 h-4 text-emerald-400" />
                  Milestones ({selectedProject.milestones?.length || 0})
                </h4>
              </div>

              <div className="space-y-2">
                {selectedProject.milestones?.length === 0 ? (
                  <p className="text-xs text-slate-500">No milestones yet</p>
                ) : (
                  selectedProject.milestones?.map((m, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-[#141d31] border border-[#202b43] flex items-center gap-3 text-xs"
                    >
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 ${
                          m.completed ? 'text-emerald-400' : 'text-slate-600'
                        }`}
                      />
                      <span
                        className={`font-semibold ${
                          m.completed ? 'line-through text-slate-500' : 'text-slate-200'
                        }`}
                      >
                        {m.title}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Bugs & Backlog Column */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                <Bug className="w-4 h-4 text-rose-400" />
                Bug Tracker ({selectedProject.bugs?.length || 0})
              </h4>

              <div className="space-y-2">
                {selectedProject.bugs?.length === 0 ? (
                  <div className="p-4 rounded-xl bg-[#141d31] border border-[#202b43] text-center text-xs text-slate-400">
                    No active bugs logged 🎉
                  </div>
                ) : (
                  selectedProject.bugs?.map((b, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-[#141d31] border border-[#202b43] space-y-1 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-slate-200">{b.title}</span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                            b.severity === 'High' ? 'bg-rose-500/20 text-rose-300' : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {b.severity}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-400">Status: {b.status}</p>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Deployment Checklist Column */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-indigo-400" />
                Deployment Checklist
              </h4>

              <div className="space-y-2">
                {selectedProject.checklist?.length === 0 ? (
                  <p className="text-xs text-slate-500">No checklist items</p>
                ) : (
                  selectedProject.checklist?.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-[#141d31] border border-[#202b43] flex items-center gap-3 text-xs"
                    >
                      <span
                        className={`w-3.5 h-3.5 rounded flex items-center justify-center border text-[9px] ${
                          item.completed
                            ? 'bg-emerald-500 border-emerald-400 text-white font-bold'
                            : 'border-slate-600'
                        }`}
                      >
                        {item.completed && '✓'}
                      </span>
                      <span
                        className={`font-medium ${
                          item.completed ? 'text-slate-400 line-through' : 'text-slate-200'
                        }`}
                      >
                        {item.item}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create Project Modal */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
          <div
            className="w-full max-w-lg rounded-3xl bg-[#0f172a] border border-[#23314d] shadow-2xl p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-bold text-white">Create Developer Project</h3>

            <form onSubmit={handleCreateProject} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Project Name</label>
                <input
                  type="text"
                  required
                  value={newProject.name}
                  onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                  placeholder="e.g. Distributed Task Queue"
                  className="w-full px-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-white placeholder-slate-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Description</label>
                <textarea
                  rows="2"
                  value={newProject.description}
                  onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                  placeholder="Goals, architecture, and technology stack"
                  className="w-full px-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-white placeholder-slate-500 focus:outline-none"
                ></textarea>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Tech Stack (Comma-separated)
                </label>
                <input
                  type="text"
                  value={newProject.techStack}
                  onChange={(e) => setNewProject({ ...newProject, techStack: e.target.value })}
                  placeholder="React, Node.js, Express, Redis, Docker"
                  className="w-full px-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-white placeholder-slate-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Repository URL</label>
                  <input
                    type="url"
                    value={newProject.repoUrl}
                    onChange={(e) => setNewProject({ ...newProject, repoUrl: e.target.value })}
                    placeholder="https://github.com/..."
                    className="w-full px-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-white placeholder-slate-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Live URL (Optional)</label>
                  <input
                    type="url"
                    value={newProject.liveUrl}
                    onChange={(e) => setNewProject({ ...newProject, liveUrl: e.target.value })}
                    placeholder="https://app.dev..."
                    className="w-full px-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-white placeholder-slate-500 focus:outline-none"
                  />
                </div>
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
                  Create Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
