import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import {
  CheckSquare,
  Plus,
  Search,
  Filter,
  Columns,
  List,
  Calendar,
  AlertCircle,
  Clock,
  Trash2,
  Check,
  ChevronDown,
  Layers,
  ArrowUpDown,
  Tag,
  FolderGit2,
  Edit3,
} from 'lucide-react';

export const TasksPage = () => {
  const { addToast, triggerRefresh, refreshKey, setActiveFocusTask, setCurrentPage } = useApp();

  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('kanban'); // 'kanban' | 'list'

  // Filters & Search
  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedTaskIds, setSelectedTaskIds] = useState([]);

  // Create / Edit Task Modal State
  const [isCreateOpen, setCreateOpen] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [subtaskInput, setSubtaskInput] = useState('');
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    priority: 'Medium',
    status: 'Todo',
    category: 'Backend',
    projectId: '',
    dueDate: '',
    estimatedMinutes: 45,
    tags: '',
    subtasks: [],
  });

  const statuses = ['Backlog', 'Todo', 'In Progress', 'Review', 'Done'];
  const priorities = ['Low', 'Medium', 'High', 'Urgent'];
  const categories = ['Backend', 'Frontend', 'Setup', 'Database', 'DevOps', 'Testing', 'Learning', 'Other'];

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (priorityFilter) params.priority = priorityFilter;
      if (categoryFilter) params.category = categoryFilter;
      if (statusFilter) params.status = statusFilter;

      const [tasksRes, projectsRes] = await Promise.all([
        api.tasks.getTasks(params),
        api.projects.getProjects(),
      ]);

      if (tasksRes?.tasks) setTasks(tasksRes.tasks);
      if (projectsRes?.projects) setProjects(projectsRes.projects);
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [search, priorityFilter, categoryFilter, statusFilter, refreshKey]);

  const openCreateModal = () => {
    setEditingTaskId(null);
    setSubtaskInput('');
    setNewTask({
      title: '',
      description: '',
      priority: 'Medium',
      status: 'Todo',
      category: 'Backend',
      projectId: '',
      dueDate: '',
      estimatedMinutes: 45,
      tags: '',
      subtasks: [],
    });
    setCreateOpen(true);
  };

  const openEditModal = (task) => {
    setEditingTaskId(task._id);
    setSubtaskInput('');
    setNewTask({
      title: task.title || '',
      description: task.description || '',
      priority: task.priority || 'Medium',
      status: task.status || 'Todo',
      category: task.category || 'Backend',
      projectId: task.projectId?._id || task.projectId || '',
      dueDate: task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '',
      estimatedMinutes: task.estimatedMinutes || 45,
      tags: Array.isArray(task.tags) ? task.tags.join(', ') : '',
      subtasks: Array.isArray(task.subtasks)
        ? task.subtasks.map((s) => ({ title: s.title, completed: Boolean(s.completed) }))
        : [],
    });
    setCreateOpen(true);
  };

  const handleSaveTask = async (e) => {
    e.preventDefault();
    if (!newTask.title.trim()) return;

    try {
      const payload = {
        ...newTask,
        projectId: newTask.projectId || null,
        tags: newTask.tags ? newTask.tags.split(',').map((t) => t.trim()).filter(Boolean) : [],
        dueDate: newTask.dueDate ? new Date(newTask.dueDate) : null,
        subtasks: (newTask.subtasks || []).filter((s) => s.title.trim()),
      };

      if (editingTaskId) {
        await api.tasks.updateTask(editingTaskId, payload);
        addToast('Task updated successfully', 'success');
      } else {
        await api.tasks.createTask(payload);
        addToast('Task created successfully', 'success');
      }
      setCreateOpen(false);
      setEditingTaskId(null);
      setSubtaskInput('');
      setNewTask({
        title: '',
        description: '',
        priority: 'Medium',
        status: 'Todo',
        category: 'Backend',
        projectId: '',
        dueDate: '',
        estimatedMinutes: 45,
        tags: '',
        subtasks: [],
      });
      fetchTasks();
      triggerRefresh();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleUpdateStatus = async (taskId, newStatus) => {
    try {
      await api.tasks.updateTask(taskId, { status: newStatus });
      addToast(`Moved to ${newStatus}`, 'info');
      fetchTasks();
      triggerRefresh();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    try {
      await api.tasks.deleteTask(taskId);
      addToast('Task deleted', 'info');
      fetchTasks();
      triggerRefresh();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleBulkAction = async (action, value) => {
    if (selectedTaskIds.length === 0) return;
    try {
      await api.tasks.bulkUpdate({ taskIds: selectedTaskIds, action, value });
      addToast(`Bulk action applied to ${selectedTaskIds.length} tasks`, 'success');
      setSelectedTaskIds([]);
      fetchTasks();
      triggerRefresh();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const toggleSelectTask = (id) => {
    setSelectedTaskIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const isOverdue = (task) => {
    if (!task.dueDate || task.status === 'Done') return false;
    return new Date(task.dueDate) < new Date();
  };

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-200">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
            <CheckSquare className="w-6 h-6 text-indigo-400" />
            Task Manager
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Organize, prioritize, and conquer your developer sprints.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {/* View Toggle */}
          <div className="flex items-center p-1 rounded-xl bg-[#131b2e] border border-[#212c44] text-xs">
            <button
              onClick={() => setViewMode('kanban')}
              className={`p-1.5 px-3 rounded-lg font-semibold flex items-center gap-1.5 transition-all ${
                viewMode === 'kanban'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Columns className="w-3.5 h-3.5" />
              <span>Kanban</span>
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 px-3 rounded-lg font-semibold flex items-center gap-1.5 transition-all ${
                viewMode === 'list'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>List</span>
            </button>
          </div>

          <button
            onClick={openCreateModal}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-500/20 transition-all flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>New Task</span>
          </button>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="p-4 rounded-2xl bg-[#111828] border border-[#1e273d] flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, description, or tags..."
            className="w-full bg-transparent text-white placeholder-slate-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-[#151f33] border border-slate-700/60 text-slate-300 focus:outline-none"
          >
            <option value="">All Priorities</option>
            {priorities.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-[#151f33] border border-slate-700/60 text-slate-300 focus:outline-none"
          >
            <option value="">All Categories</option>
            {['Backend', 'Frontend', 'Setup', 'Database', 'DevOps', 'Testing', 'Learning'].map(
              (cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              )
            )}
          </select>

          {/* Bulk Actions Menu if items selected */}
          {selectedTaskIds.length > 0 && (
            <div className="flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/30 px-3 py-1 rounded-xl">
              <span className="font-semibold text-indigo-300">{selectedTaskIds.length} selected</span>
              <button
                onClick={() => handleBulkAction('status', 'Done')}
                className="px-2 py-0.5 rounded bg-emerald-600 text-white font-semibold hover:bg-emerald-500"
              >
                Mark Done
              </button>
              <button
                onClick={() => handleBulkAction('delete')}
                className="px-2 py-0.5 rounded bg-rose-600 text-white font-semibold hover:bg-rose-500"
              >
                Delete
              </button>
            </div>
          )}
        </div>
      </div>

      {/* KANBAN BOARD VIEW */}
      {viewMode === 'kanban' ? (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {statuses.map((status) => {
            const columnTasks = tasks.filter((t) => t.status === status);

            return (
              <div
                key={status}
                className="flex flex-col rounded-3xl bg-[#0f1626] border border-[#1b253b] p-3.5 space-y-3 min-h-[500px]"
              >
                {/* Column Header */}
                <div className="flex items-center justify-between px-2 py-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-2.5 h-2.5 rounded-full ${
                        status === 'Done'
                          ? 'bg-emerald-400'
                          : status === 'In Progress'
                          ? 'bg-indigo-400'
                          : status === 'Review'
                          ? 'bg-amber-400'
                          : 'bg-slate-400'
                      }`}
                    ></span>
                    <h3 className="text-xs font-bold text-white tracking-wide">{status}</h3>
                  </div>
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-slate-800 text-slate-400">
                    {columnTasks.length}
                  </span>
                </div>

                {/* Cards in Column */}
                <div className="space-y-2.5 flex-1 overflow-y-auto">
                  {columnTasks.map((task) => {
                    const overdue = isOverdue(task);

                    return (
                      <div
                        key={task._id}
                        className="p-3.5 rounded-2xl bg-[#141d31] border border-[#202b43] hover:border-indigo-500/40 transition-all space-y-2.5 shadow-md group relative"
                      >
                        {/* Tags & Priority */}
                        <div className="flex items-center justify-between gap-2 text-[10px]">
                          <span
                            className={`px-2 py-0.5 rounded-md font-semibold ${
                              task.priority === 'Urgent'
                                ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                                : task.priority === 'High'
                                ? 'bg-amber-500/20 text-amber-400'
                                : 'bg-slate-800 text-slate-300'
                            }`}
                          >
                            {task.priority}
                          </span>

                          <span className="text-slate-400 font-mono text-[10px]">
                            {task.category}
                          </span>
                        </div>

                        {/* Title & Desc */}
                        <div>
                          <h4 className="text-xs font-bold text-white leading-snug group-hover:text-indigo-300 transition-colors">
                            {task.title}
                          </h4>
                          {task.description && (
                            <p className="text-[11px] text-slate-400 line-clamp-2 mt-1">
                              {task.description}
                            </p>
                          )}
                        </div>

                        {/* Project Badge */}
                        {task.projectId?.name && (
                          <div className="flex items-center gap-1.5 text-[10px] text-indigo-300 font-semibold">
                            <FolderGit2 className="w-3 h-3 text-indigo-400" />
                            <span>{task.projectId.name}</span>
                          </div>
                        )}

                        {/* Subtasks Progress */}
                        {task.subtasks?.length > 0 && (
                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-[10px] text-slate-400">
                              <span>Subtasks</span>
                              <span>
                                {task.subtasks.filter((s) => s.completed).length}/{task.subtasks.length}
                              </span>
                            </div>
                            <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                              <div
                                className="h-full bg-emerald-500"
                                style={{
                                  width: `${
                                    (task.subtasks.filter((s) => s.completed).length /
                                      task.subtasks.length) *
                                    100
                                  }%`,
                                }}
                              ></div>
                            </div>
                          </div>
                        )}

                        {/* Overdue Alert */}
                        {overdue && (
                          <div className="flex items-center gap-1 text-[10px] font-semibold text-rose-400">
                            <AlertCircle className="w-3 h-3" />
                            <span>Overdue</span>
                          </div>
                        )}

                        {/* Footer & Move Controls */}
                        <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-[11px]">
                          <div className="flex items-center gap-1 text-slate-400 font-mono text-[10px]">
                            <Clock className="w-3 h-3" />
                            <span>{task.estimatedMinutes || 30}m</span>
                          </div>

                          <div className="flex items-center gap-1">
                            {/* Focus Button */}
                            <button
                              onClick={() => {
                                setActiveFocusTask(task);
                                setCurrentPage('focus');
                              }}
                              className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 text-[10px] font-semibold hover:bg-indigo-500/30"
                              title="Focus on this task"
                            >
                              Focus
                            </button>

                            {/* Move Dropdown */}
                            <select
                              value={task.status}
                              onChange={(e) => handleUpdateStatus(task._id, e.target.value)}
                              className="text-[10px] bg-slate-800 rounded px-1.5 py-0.5 text-slate-300 focus:outline-none"
                            >
                              {statuses.map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>

                            <button
                              onClick={() => openEditModal(task)}
                              className="p-1 text-slate-400 hover:text-indigo-300"
                              title="Edit task"
                            >
                              <Edit3 className="w-3 h-3" />
                            </button>

                            <button
                              onClick={() => handleDeleteTask(task._id)}
                              className="p-1 text-slate-500 hover:text-rose-400"
                            >
                              ✕
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* LIST VIEW */
        <div className="rounded-3xl bg-[#111828] border border-[#1e273d] overflow-hidden shadow-xl">
          <div className="p-4 border-b border-slate-800 grid grid-cols-12 gap-3 text-xs font-bold text-slate-400 uppercase tracking-wider">
            <div className="col-span-1">Select</div>
            <div className="col-span-5">Task</div>
            <div className="col-span-2">Priority</div>
            <div className="col-span-2">Status</div>
            <div className="col-span-2 text-right">Actions</div>
          </div>

          <div className="divide-y divide-slate-800/60">
            {tasks.map((task) => (
              <div
                key={task._id}
                className="p-4 grid grid-cols-12 gap-3 items-center text-xs hover:bg-[#151f33] transition-colors"
              >
                <div className="col-span-1">
                  <input
                    type="checkbox"
                    checked={selectedTaskIds.includes(task._id)}
                    onChange={() => toggleSelectTask(task._id)}
                    className="rounded bg-slate-800 border-slate-700 text-indigo-600 focus:ring-0"
                  />
                </div>

                <div className="col-span-5 space-y-0.5">
                  <p
                    className={`font-semibold ${
                      task.status === 'Done' ? 'line-through text-slate-500' : 'text-white'
                    }`}
                  >
                    {task.title}
                  </p>
                  <p className="text-[11px] text-slate-400">{task.category}</p>
                </div>

                <div className="col-span-2">
                  <span
                    className={`px-2 py-0.5 rounded-md font-semibold text-[10px] ${
                      task.priority === 'High'
                        ? 'bg-rose-500/20 text-rose-400'
                        : 'bg-amber-500/20 text-amber-400'
                    }`}
                  >
                    {task.priority}
                  </span>
                </div>

                <div className="col-span-2">
                  <select
                    value={task.status}
                    onChange={(e) => handleUpdateStatus(task._id, e.target.value)}
                    className="px-2 py-1 rounded bg-[#151f33] border border-slate-700 text-slate-200 text-xs"
                  >
                    {statuses.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-span-2 text-right space-x-2">
                  <button
                    onClick={() => openEditModal(task)}
                    className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => {
                      setActiveFocusTask(task);
                      setCurrentPage('focus');
                    }}
                    className="px-2 py-1 rounded bg-indigo-600/20 text-indigo-300 font-semibold"
                  >
                    Focus
                  </button>
                  <button
                    onClick={() => handleDeleteTask(task._id)}
                    className="px-2 py-1 rounded text-rose-400 hover:bg-rose-500/20"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Create Task Modal */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
          <div
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl bg-[#0f172a] border border-[#23314d] shadow-2xl p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-bold text-white">
              {editingTaskId ? 'Edit Task' : 'Create Developer Task'}
            </h3>

            <form onSubmit={handleSaveTask} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={newTask.title}
                  onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                  placeholder="e.g. Implement refresh token rotation"
                  className="w-full px-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Description</label>
                <textarea
                  rows="2"
                  value={newTask.description}
                  onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                  placeholder="Technical details, AC, or endpoints"
                  className="w-full px-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-white placeholder-slate-500 focus:outline-none"
                ></textarea>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Priority</label>
                  <select
                    value={newTask.priority}
                    onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-slate-200 focus:outline-none"
                  >
                    {priorities.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Initial Status</label>
                  <select
                    value={newTask.status}
                    onChange={(e) => setNewTask({ ...newTask, status: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-slate-200 focus:outline-none"
                  >
                    {statuses.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Project Association</label>
                  <select
                    value={newTask.projectId}
                    onChange={(e) => setNewTask({ ...newTask, projectId: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-slate-200 focus:outline-none"
                  >
                    <option value="">No Project (General)</option>
                    {projects.map((p) => (
                      <option key={p._id} value={p._id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Estimated Minutes</label>
                  <input
                    type="number"
                    value={newTask.estimatedMinutes}
                    onChange={(e) => setNewTask({ ...newTask, estimatedMinutes: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Category</label>
                  <select
                    value={newTask.category}
                    onChange={(e) => setNewTask({ ...newTask, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-slate-200 focus:outline-none focus:border-indigo-500"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Due Date</label>
                  <input
                    type="date"
                    value={newTask.dueDate}
                    onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Tags (Comma-separated)</label>
                <input
                  type="text"
                  value={newTask.tags}
                  onChange={(e) => setNewTask({ ...newTask, tags: e.target.value })}
                  placeholder="Security, JWT, Express"
                  className="w-full px-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-white placeholder-slate-500 focus:outline-none"
                />
              </div>

              {/* Subtasks Builder */}
              <div className="space-y-2">
                <label className="block text-slate-300 font-semibold">
                  Subtasks ({newTask.subtasks.length})
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={subtaskInput}
                    onChange={(e) => setSubtaskInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        if (!subtaskInput.trim()) return;
                        setNewTask({
                          ...newTask,
                          subtasks: [
                            ...newTask.subtasks,
                            { title: subtaskInput.trim(), completed: false },
                          ],
                        });
                        setSubtaskInput('');
                      }
                    }}
                    placeholder="Add a subtask and press Enter..."
                    className="flex-1 px-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!subtaskInput.trim()) return;
                      setNewTask({
                        ...newTask,
                        subtasks: [
                          ...newTask.subtasks,
                          { title: subtaskInput.trim(), completed: false },
                        ],
                      });
                      setSubtaskInput('');
                    }}
                    className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-semibold"
                  >
                    + Add
                  </button>
                </div>

                {newTask.subtasks.length > 0 && (
                  <div className="space-y-1.5 max-h-32 overflow-y-auto pt-1">
                    {newTask.subtasks.map((st, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-[#151f33] border border-slate-800"
                      >
                        <label className="flex items-center gap-2 flex-1 min-w-0 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={st.completed}
                            onChange={() => {
                              const updated = [...newTask.subtasks];
                              updated[idx] = { ...updated[idx], completed: !updated[idx].completed };
                              setNewTask({ ...newTask, subtasks: updated });
                            }}
                            className="rounded bg-slate-800 border-slate-700 text-indigo-600"
                          />
                          <span
                            className={`truncate ${
                              st.completed ? 'line-through text-slate-500' : 'text-slate-200'
                            }`}
                          >
                            {st.title}
                          </span>
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            setNewTask({
                              ...newTask,
                              subtasks: newTask.subtasks.filter((_, i) => i !== idx),
                            });
                          }}
                          className="text-slate-500 hover:text-rose-400 px-1"
                          title="Remove subtask"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => {
                    setCreateOpen(false);
                    setEditingTaskId(null);
                  }}
                  className="px-4 py-2 rounded-xl text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold shadow-md"
                >
                  {editingTaskId ? 'Save Changes' : 'Create Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
