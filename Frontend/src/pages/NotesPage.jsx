import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import {
  FileText,
  Plus,
  Search,
  Pin,
  Trash2,
  Code2,
  Tag,
  BookOpen,
} from 'lucide-react';

export const NotesPage = () => {
  const { addToast, triggerRefresh, refreshKey } = useApp();

  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedNote, setSelectedNote] = useState(null);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  // New Note Modal State
  const [isCreateOpen, setCreateOpen] = useState(false);
  const [newNote, setNewNote] = useState({
    title: '',
    category: 'Backend',
    tags: '',
    content: '',
    isPinned: false,
  });

  const categories = ['All', 'Architecture', 'Backend', 'Database', 'Security', 'Frontend', 'Snippet', 'Tips', 'General'];

  const fetchNotes = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (categoryFilter !== 'All') params.category = categoryFilter;

      const res = await api.notes.getNotes(params);
      if (res?.notes) {
        setNotes(res.notes);
        if (!selectedNote && res.notes.length > 0) {
          setSelectedNote(res.notes[0]);
        } else if (selectedNote) {
          const updated = res.notes.find((n) => n._id === selectedNote._id);
          if (updated) setSelectedNote(updated);
        }
      }
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotes();
  }, [search, categoryFilter, refreshKey]);

  const handleCreateNote = async (e) => {
    e.preventDefault();
    if (!newNote.title.trim()) return;

    try {
      const payload = {
        ...newNote,
        tags: newNote.tags.split(',').map((t) => t.trim()).filter(Boolean),
      };

      await api.notes.createNote(payload);
      addToast('Note saved successfully!', 'success');
      setCreateOpen(false);
      setNewNote({ title: '', category: 'Backend', tags: '', content: '', isPinned: false });
      fetchNotes();
      triggerRefresh();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleTogglePin = async (note) => {
    try {
      await api.notes.updateNote(note._id, { isPinned: !note.isPinned });
      addToast(note.isPinned ? 'Note unpinned' : 'Note pinned to top', 'info');
      fetchNotes();
      triggerRefresh();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleDeleteNote = async (id) => {
    if (!window.confirm('Delete this developer note?')) return;
    try {
      await api.notes.deleteNote(id);
      addToast('Note deleted', 'info');
      if (selectedNote?._id === id) setSelectedNote(null);
      fetchNotes();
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
            <FileText className="w-6 h-6 text-indigo-400" />
            Developer Notes & Snippets
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Documentation, architecture patterns, code snippets, and interview cheatsheets.
          </p>
        </div>

        <button
          onClick={() => setCreateOpen(true)}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-500/20 transition-all flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>New Note</span>
        </button>
      </div>

      {/* Search & Category Filter */}
      <div className="flex items-center gap-3 overflow-x-auto pb-1 text-xs">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#131b2e] border border-slate-700/60 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search notes..."
            className="w-full bg-transparent text-white placeholder-slate-500 focus:outline-none"
          />
        </div>

        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategoryFilter(cat)}
            className={`px-3 py-1.5 rounded-xl font-semibold transition-all shrink-0 ${
              categoryFilter === cat
                ? 'bg-indigo-600 text-white shadow-md'
                : 'bg-[#131b2e] text-slate-400 hover:text-white border border-[#212c44]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Two Column Layout: Notes List & Note Viewer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Notes List (5 cols) */}
        <div className="lg:col-span-5 space-y-3">
          {notes.length === 0 ? (
            <div className="p-8 rounded-3xl bg-[#111828] border border-[#1e273d] text-center text-xs text-slate-400">
              No notes found. Create your first note above!
            </div>
          ) : (
            notes.map((note) => {
              const isSelected = selectedNote?._id === note._id;

              return (
                <div
                  key={note._id}
                  onClick={() => setSelectedNote(note)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer space-y-2 shadow-md ${
                    isSelected
                      ? 'bg-[#151f35] border-indigo-500/60 ring-2 ring-indigo-500/30'
                      : 'bg-[#111828] border-[#1e273d] hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-800 text-indigo-300">
                      {note.category}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleTogglePin(note);
                      }}
                      className={`p-1 rounded ${
                        note.isPinned ? 'text-amber-400' : 'text-slate-500 hover:text-slate-300'
                      }`}
                    >
                      <Pin className="w-3.5 h-3.5 fill-current" />
                    </button>
                  </div>

                  <h3 className="text-sm font-bold text-white line-clamp-1">{note.title}</h3>
                  <p className="text-xs text-slate-400 line-clamp-2">{note.content}</p>

                  {note.tags?.length > 0 && (
                    <div className="flex items-center gap-1.5 flex-wrap pt-1">
                      {note.tags.map((tag, i) => (
                        <span
                          key={i}
                          className="text-[10px] px-1.5 py-0.5 rounded bg-black/40 text-slate-400 border border-white/5 font-mono"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Right Column: Note Viewer & Editor (7 cols) */}
        <div className="lg:col-span-7">
          {selectedNote ? (
            <div className="p-6 rounded-3xl bg-[#111828] border border-[#1e273d] shadow-xl space-y-5">
              <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                      {selectedNote.category}
                    </span>
                    {selectedNote.isPinned && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 flex items-center gap-1">
                        <Pin className="w-3 h-3" /> Pinned
                      </span>
                    )}
                  </div>
                  <h2 className="text-lg font-bold text-white">{selectedNote.title}</h2>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleTogglePin(selectedNote)}
                    className="p-2 rounded-xl bg-[#151f33] hover:bg-slate-800 text-slate-300 text-xs"
                    title="Toggle Pin"
                  >
                    <Pin className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteNote(selectedNote._id)}
                    className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs"
                    title="Delete Note"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Note Content Display with Markdown-friendly formatting */}
              <div className="text-xs text-slate-200 leading-relaxed font-sans whitespace-pre-line p-4 rounded-2xl bg-[#0c1220] border border-slate-800/80">
                {selectedNote.content}
              </div>

              {selectedNote.tags?.length > 0 && (
                <div className="flex items-center gap-2 pt-2 text-xs text-slate-400">
                  <Tag className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Tags: {selectedNote.tags.join(', ')}</span>
                </div>
              )}
            </div>
          ) : (
            <div className="p-12 rounded-3xl bg-[#111828] border border-[#1e273d] text-center text-xs text-slate-400">
              Select a note on the left or click "New Note" to create one.
            </div>
          )}
        </div>
      </div>

      {/* Create Note Modal */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
          <div
            className="w-full max-w-lg rounded-3xl bg-[#0f172a] border border-[#23314d] shadow-2xl p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-bold text-white">Create Developer Note</h3>

            <form onSubmit={handleCreateNote} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={newNote.title}
                  onChange={(e) => setNewNote({ ...newNote, title: e.target.value })}
                  placeholder="e.g. Redis Cache Invalidation Strategies"
                  className="w-full px-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-white placeholder-slate-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Category</label>
                  <select
                    value={newNote.category}
                    onChange={(e) => setNewNote({ ...newNote, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-slate-200 focus:outline-none"
                  >
                    {categories
                      .filter((c) => c !== 'All')
                      .map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Tags (Comma-separated)</label>
                  <input
                    type="text"
                    value={newNote.tags}
                    onChange={(e) => setNewNote({ ...newNote, tags: e.target.value })}
                    placeholder="Redis, Backend, Cache"
                    className="w-full px-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-white placeholder-slate-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Content (Markdown / Code)</label>
                <textarea
                  rows="6"
                  required
                  value={newNote.content}
                  onChange={(e) => setNewNote({ ...newNote, content: e.target.value })}
                  placeholder="Write your notes, code blocks, or architecture thoughts..."
                  className="w-full px-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-white placeholder-slate-500 font-mono text-xs focus:outline-none"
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
                  Save Note
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
