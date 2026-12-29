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
  Edit3,
  Trash2,
  X,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

const PROJECT_COLORS = ['#6366f1', '#8b5cf6', '#10b981', '#f59e0b', '#3b82f6', '#ec4899'];

const INITIAL_PROJECT_FORM = {
  name: '',
  description: '',
  status: 'In Progress',
  color: '#6366f1',
  techStack: '',
  repoUrl: '',
  liveUrl: '',
  deadline: '',
  milestones: [],
  checklist: [],
};

export const ProjectsPage = () => {
  const { addToast, triggerRefresh, refreshKey, setCurrentPage } = useApp();

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState(null);

  // Create / Edit Project Wizard Modal State
  const [isCreateOpen, setCreateOpen] = useState(false);
  const [editingProjectId, setEditingProjectId] = useState(null);
  const [formStage, setFormStage] = useState(1); // 1 | 2 | 3
  const [saving, setSaving] = useState(false);
  const [newProject, setNewProject] = useState(INITIAL_PROJECT_FORM);
  const [milestoneInput, setMilestoneInput] = useState('');
  const [checklistInput, setChecklistInput] = useState('');

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const res = await api.projects.getProjects();
      if (res?.projects) {
        const uniqueProjects = Array.from(
          new Map(res.projects.map((p) => [p._id, p])).values()
        );
        setProjects(uniqueProjects);
        if (uniqueProjects.length === 0) {
          setSelectedProject(null);
        } else if (selectedProject) {
          const updated = uniqueProjects.find((p) => p._id === selectedProject._id);
          setSelectedProject(updated || null);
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

  const openCreateModal = () => {
    setEditingProjectId(null);
    setFormStage(1);
    setMilestoneInput('');
    setChecklistInput('');
    setNewProject(INITIAL_PROJECT_FORM);
    setCreateOpen(true);
  };

  const openEditModal = (proj) => {
    setEditingProjectId(proj._id);
    setFormStage(1);
    setMilestoneInput('');
    setChecklistInput('');
    setNewProject({
      name: proj.name || '',
      description: proj.description || '',
      status: proj.status || 'In Progress',
      color: proj.color || '#6366f1',
      techStack: Array.isArray(proj.techStack) ? proj.techStack.join(', ') : '',
      repoUrl: proj.repoUrl || '',
      liveUrl: proj.liveUrl || '',
      deadline: proj.deadline ? new Date(proj.deadline).toISOString().split('T')[0] : '',
      milestones: Array.isArray(proj.milestones)
        ? proj.milestones.map((m) => ({
          title: m.title,
          completed: Boolean(m.completed),
          dueDate: m.dueDate || undefined,
        }))
        : [],
      checklist: Array.isArray(proj.checklist)
        ? proj.checklist.map((c) => ({
          item: c.item,
          completed: Boolean(c.completed),
        }))
        : [],
    });
    setCreateOpen(true);
  };

  const handleSaveProject = async (e) => {
    e.preventDefault();
    if (formStage < 3) {
      handleNextStage();
      return;
    }
    if (saving) return;
    if (!newProject.name.trim()) {
      setFormStage(1);
      addToast('Project name is required', 'error');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...newProject,
        name: newProject.name.trim(),
        techStack: newProject.techStack
          ? newProject.techStack.split(',').map((s) => s.trim()).filter(Boolean)
          : [],
        deadline: newProject.deadline ? new Date(newProject.deadline) : null,
      };

      if (editingProjectId) {
        await api.projects.updateProject(editingProjectId, payload);
        addToast('Project updated successfully!', 'success');
      } else {
        await api.projects.createProject(payload);
        addToast('Project created successfully!', 'success');
      }
      setCreateOpen(false);
      setEditingProjectId(null);
      setFormStage(1);
      setNewProject(INITIAL_PROJECT_FORM);
      triggerRefresh();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProject = async (proj) => {
    if (
      !window.confirm(
        `Are you sure you want to delete "${proj.name}"? Linked tasks will be unlinked.`
      )
    ) {
      return;
    }
    try {
      await api.projects.deleteProject(proj._id);
      addToast(`Project "${proj.name}" deleted`, 'info');
      if (selectedProject?._id === proj._id) setSelectedProject(null);
      fetchProjects();
      triggerRefresh();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleNextStage = () => {
    if (formStage === 1 && !newProject.name.trim()) {
      addToast('Please enter a project name before continuing', 'error');
      return;
    }
    setFormStage((prev) => Math.min(3, prev + 1));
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
          onClick={openCreateModal}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-500/20 transition-all flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>New Project</span>
        </button>
      </div>

      {/* Projects Grid Cards */}
      {loading ? (
        <div className="p-10 rounded-3xl bg-[#111828] border border-[#1e273d] text-center text-xs text-slate-400">
          Loading projects...
        </div>
      ) : projects.length === 0 ? (
        <div className="p-12 rounded-3xl bg-[#111828] border border-[#1e273d] shadow-xl text-center space-y-3">
          <FolderGit2 className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="text-base font-bold text-white">No projects yet</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Create your first developer project to track milestones, bugs, tech stack, and deployment checklists.
          </p>
          {/* <button
            onClick={openCreateModal}
            className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-500/20 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>New Project</span>
          </button> */}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {projects.map((proj) => {
            const isSelected = selectedProject?._id === proj._id;

            return (
              <div
                key={proj._id}
                onClick={() =>
                  setSelectedProject(isSelected ? null : proj)
                }
                className={`p-5 rounded-3xl border transition-all cursor-pointer space-y-4 shadow-lg ${isSelected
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
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-xs font-bold text-indigo-300 mr-1">
                      {proj.stats?.progressPercentage ?? 50}%
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openEditModal(proj);
                      }}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                      title="Edit Project"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteProject(proj);
                      }}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                      title="Delete Project"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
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
      )}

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
              <button
                type="button"
                onClick={() => openEditModal(selectedProject)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-200 transition-colors"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => handleDeleteProject(selectedProject)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-xs font-semibold text-rose-300 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                title="Close Details"
              >
                <X className="w-4 h-4" />
              </button>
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
                        className={`w-4 h-4 shrink-0 ${m.completed ? 'text-emerald-400' : 'text-slate-600'
                          }`}
                      />
                      <span
                        className={`font-semibold ${m.completed ? 'line-through text-slate-500' : 'text-slate-200'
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
                          className={`text-[10px] font-bold px-2 py-0.5 rounded ${b.severity === 'High' ? 'bg-rose-500/20 text-rose-300' : 'bg-slate-800 text-slate-400'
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
                        className={`w-3.5 h-3.5 rounded flex items-center justify-center border text-[9px] ${item.completed
                          ? 'bg-emerald-500 border-emerald-400 text-white font-bold'
                          : 'border-slate-600'
                          }`}
                      >
                        {item.completed && '✓'}
                      </span>
                      <span
                        className={`font-medium ${item.completed ? 'text-slate-400 line-through' : 'text-slate-200'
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

      {/* Create / Edit Project Stage-by-Stage Modal */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
          <div
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl bg-[#0f172a] border border-[#23314d] shadow-2xl p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white">
                  {editingProjectId ? 'Edit Developer Project' : 'Create Developer Project'}
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Stage {formStage} of 3 — Fill project details step by step
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setCreateOpen(false);
                  setEditingProjectId(null);
                }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Stage Progress Stepper */}
            <div className="grid grid-cols-3 gap-2 text-[11px]">
              {[
                { step: 1, label: 'Basic Info' },
                { step: 2, label: 'Tech & Links' },
                { step: 3, label: 'Milestones' },
              ].map((s) => {
                const isActive = formStage === s.step;
                const isDone = formStage > s.step;
                return (
                  <button
                    key={s.step}
                    type="button"
                    onClick={() => {
                      if (s.step > 1 && !newProject.name.trim()) {
                        addToast('Please enter a project name first', 'error');
                        return;
                      }
                      setFormStage(s.step);
                    }}
                    className={`py-2 px-2 rounded-xl border font-semibold transition-all flex items-center justify-center gap-1.5 ${isActive
                      ? 'bg-indigo-600/20 border-indigo-500 text-indigo-200'
                      : isDone
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                        : 'bg-[#151f33] border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                  >
                    <span className="font-mono">{s.step}.</span>
                    <span>{s.label}</span>
                  </button>
                );
              })}
            </div>

            <form onSubmit={handleSaveProject} className="space-y-4 text-xs">
              {/* Stage 1: Basic Info */}
              {formStage === 1 && (
                <div className="space-y-3.5">
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Project Name *</label>
                    <input
                      type="text"
                      required
                      value={newProject.name}
                      onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                      placeholder="e.g. Distributed Task Queue"
                      className="w-full px-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Description</label>
                    <textarea
                      rows="3"
                      value={newProject.description}
                      onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                      placeholder="Goals, architecture, and overview"
                      className="w-full px-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                    ></textarea>
                  </div>

                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Status</label>
                    <select
                      value={newProject.status}
                      onChange={(e) => setNewProject({ ...newProject, status: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-slate-200 focus:outline-none focus:border-indigo-500"
                    >
                      <option value="Planning">Planning</option>
                      <option value="In Progress">In Progress</option>
                      <option value="On Hold">On Hold</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-300 font-semibold mb-1.5">Project Color</label>
                    <div className="flex items-center gap-2">
                      {PROJECT_COLORS.map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          onClick={() => setNewProject({ ...newProject, color: hex })}
                          className={`w-7 h-7 rounded-lg transition-all ${newProject.color === hex ? 'ring-2 ring-white scale-110' : 'opacity-70 hover:opacity-100'
                            }`}
                          style={{ backgroundColor: hex }}
                          title={hex}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Stage 2: Tech & Links */}
              {formStage === 2 && (
                <div className="space-y-3.5">
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">
                      Tech Stack (Comma-separated)
                    </label>
                    <input
                      type="text"
                      value={newProject.techStack}
                      onChange={(e) => setNewProject({ ...newProject, techStack: e.target.value })}
                      placeholder="React, Node.js, Express, Redis, Docker"
                      className="w-full px-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Repository URL</label>
                    <input
                      type="url"
                      value={newProject.repoUrl}
                      onChange={(e) => setNewProject({ ...newProject, repoUrl: e.target.value })}
                      placeholder="https://github.com/..."
                      className="w-full px-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Live URL (Optional)</label>
                    <input
                      type="url"
                      value={newProject.liveUrl}
                      onChange={(e) => setNewProject({ ...newProject, liveUrl: e.target.value })}
                      placeholder="https://app.dev..."
                      className="w-full px-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Deadline (Optional)</label>
                    <input
                      type="date"
                      value={newProject.deadline}
                      onChange={(e) => setNewProject({ ...newProject, deadline: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
              )}

              {/* Stage 3: Milestones & Deployment Checklist */}
              {formStage === 3 && (
                <div className="space-y-4">
                  {/* Milestones */}
                  <div className="space-y-2">
                    <label className="block text-slate-300 font-semibold">
                      Milestones ({newProject.milestones.length})
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={milestoneInput}
                        onChange={(e) => setMilestoneInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            if (!milestoneInput.trim()) return;
                            setNewProject({
                              ...newProject,
                              milestones: [
                                ...newProject.milestones,
                                { title: milestoneInput.trim(), completed: false },
                              ],
                            });
                            setMilestoneInput('');
                          }
                        }}
                        placeholder="Add milestone..."
                        className="flex-1 px-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!milestoneInput.trim()) return;
                          setNewProject({
                            ...newProject,
                            milestones: [
                              ...newProject.milestones,
                              { title: milestoneInput.trim(), completed: false },
                            ],
                          });
                          setMilestoneInput('');
                        }}
                        className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-semibold"
                      >
                        + Add
                      </button>
                    </div>
                    {newProject.milestones.length > 0 && (
                      <div className="space-y-1.5 max-h-28 overflow-y-auto">
                        {newProject.milestones.map((m, idx) => (
                          <div
                            key={idx}
                            className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-[#151f33] border border-slate-800"
                          >
                            <label className="flex items-center gap-2 flex-1 min-w-0 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={m.completed}
                                onChange={() => {
                                  const updated = [...newProject.milestones];
                                  updated[idx] = { ...updated[idx], completed: !updated[idx].completed };
                                  setNewProject({ ...newProject, milestones: updated });
                                }}
                                className="rounded bg-slate-800 border-slate-700 text-emerald-500"
                              />
                              <span className={m.completed ? 'line-through text-slate-500 truncate' : 'text-slate-200 truncate'}>
                                {m.title}
                              </span>
                            </label>
                            <button
                              type="button"
                              onClick={() =>
                                setNewProject({
                                  ...newProject,
                                  milestones: newProject.milestones.filter((_, i) => i !== idx),
                                })
                              }
                              className="text-slate-500 hover:text-rose-400 px-1"
                            >
                              ✕
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Deployment Checklist */}
                  <div className="space-y-2">
                    <label className="block text-slate-300 font-semibold">
                      Deployment Checklist ({newProject.checklist.length})
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={checklistInput}
                        onChange={(e) => setChecklistInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            if (!checklistInput.trim()) return;
                            setNewProject({
                              ...newProject,
                              checklist: [
                                ...newProject.checklist,
                                { item: checklistInput.trim(), completed: false },
                              ],
                            });
                            setChecklistInput('');
                          }
                        }}
                        placeholder="Add checklist item..."
                        className="flex-1 px-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!checklistInput.trim()) return;
                          setNewProject({
                            ...newProject,
                            checklist: [
                              ...newProject.checklist,
                              { item: checklistInput.trim(), completed: false },
                            ],
                          });
                          setChecklistInput('');
                        }}
                        className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-semibold"
                      >
                        + Add
                      </button>
                    </div>
                    {newProject.checklist.length > 0 && (
                      <div className="space-y-1.5 max-h-28 overflow-y-auto">
                        {newProject.checklist.map((c, idx) => (
                          <div
                            key={idx}
                            className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-[#151f33] border border-slate-800"
                          >
                            <label className="flex items-center gap-2 flex-1 min-w-0 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={c.completed}
                                onChange={() => {
                                  const updated = [...newProject.checklist];
                                  updated[idx] = { ...updated[idx], completed: !updated[idx].completed };
                                  setNewProject({ ...newProject, checklist: updated });
                                }}
                                className="rounded bg-slate-800 border-slate-700 text-emerald-500"
                              />
                              <span className={c.completed ? 'line-through text-slate-500 truncate' : 'text-slate-200 truncate'}>
                                {c.item}
                              </span>
                            </label>
                            <button
                              type="button"
                              onClick={() =>
                                setNewProject({
                                  ...newProject,
                                  checklist: newProject.checklist.filter((_, i) => i !== idx),
                                })
                              }
                              className="text-slate-500 hover:text-rose-400 px-1"
                            >
                              ✕
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Footer Navigation */}
              <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-800">
                <div>
                  {formStage > 1 ? (
                    <button
                      type="button"
                      onClick={() => setFormStage((prev) => prev - 1)}
                      className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold flex items-center gap-1"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      <span>Back</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setCreateOpen(false);
                        setEditingProjectId(null);
                      }}
                      className="px-4 py-2 rounded-xl text-slate-400 hover:text-white"
                    >
                      Cancel
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {formStage < 3 ? (
                    <button
                      type="button"
                      onClick={handleNextStage}
                      className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold shadow-md flex items-center gap-1"
                    >
                      <span>Next</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={saving}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold shadow-md"
                    >
                      {saving
                        ? editingProjectId
                          ? 'Saving...'
                          : 'Creating...'
                        : editingProjectId
                          ? 'Save Changes'
                          : 'Create Project'}
                    </button>
                  )}
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
