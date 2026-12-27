import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import {
  Briefcase,
  Plus,
  Search,
  ExternalLink,
  Calendar,
  Edit3,
  Trash2,
  X,
  Globe,
} from 'lucide-react';

const getTodayDateStr = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;
};

const APPLY_PLATFORMS = [
  'Unstop',
  'LinkedIn',
  'Internshala',
  'Naukri.com',
  'Company Website',
  'Other',
];

const INITIAL_FORM = {
  companyName: '',
  websiteUrl: '',
  platform: 'LinkedIn',
  applyDate: getTodayDateStr(),
};

export const CompaniesPage = () => {
  const { addToast, triggerRefresh, refreshKey } = useApp();

  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [search, setSearch] = useState('');

  // Modal State
  const [isModalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState(INITIAL_FORM);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await api.companies.getCompanies();
        if (!cancelled) {
          setLoadError('');
          if (res?.companies) setCompanies(res.companies);
        }
      } catch (err) {
        if (!cancelled) {
          const msg = err.message || 'Failed to load company applications';
          setLoadError(msg);
          addToast(msg, 'error');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [addToast, refreshKey]);

  const openAddModal = () => {
    setEditingId(null);
    setFormData({
      companyName: '',
      websiteUrl: '',
      platform: 'LinkedIn',
      applyDate: getTodayDateStr(),
    });
    setModalOpen(true);
  };

  const openEditModal = (company) => {
    setEditingId(company._id);
    setFormData({
      companyName: company.companyName || '',
      websiteUrl: company.websiteUrl || '',
      platform: company.platform || 'Company Website',
      applyDate: company.applyDate
        ? new Date(company.applyDate).toISOString().split('T')[0]
        : getTodayDateStr(),
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (saving) return;

    const trimmedName = formData.companyName.trim();
    const trimmedUrl = formData.websiteUrl.trim();

    if (!trimmedName) {
      addToast('Company name is required', 'error');
      return;
    }

    if (!formData.applyDate) {
      addToast('Apply date is required', 'error');
      return;
    }

    if (trimmedUrl && !/^https?:\/\//i.test(trimmedUrl)) {
      addToast('Website URL must start with http:// or https://', 'error');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        companyName: trimmedName,
        websiteUrl: trimmedUrl,
        platform: formData.platform,
        applyDate: formData.applyDate,
      };

      if (editingId) {
        await api.companies.updateCompany(editingId, payload);
        addToast('Company application updated!', 'success');
      } else {
        await api.companies.createCompany(payload);
        addToast('Company application added!', 'success');
      }

      setModalOpen(false);
      setEditingId(null);
      setFormData(INITIAL_FORM);
      triggerRefresh();
    } catch (err) {
      addToast(err.message || 'Failed to save company application', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (company) => {
    if (!window.confirm(`Delete application for "${company.companyName}"?`)) return;
    try {
      await api.companies.deleteCompany(company._id);
      addToast(`Deleted "${company.companyName}"`, 'info');
      triggerRefresh();
    } catch (err) {
      addToast(err.message || 'Failed to delete company application', 'error');
    }
  };

  const filteredCompanies = companies.filter((c) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      c.companyName?.toLowerCase().includes(q) ||
      c.websiteUrl?.toLowerCase().includes(q) ||
      c.platform?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
            <Briefcase className="w-6 h-6 text-indigo-400" />
            Apply Companies
            <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
              {companies.length}
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Track companies you have applied to with website links and apply dates.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-500/20 transition-all flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Company</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="p-4 rounded-2xl bg-[#111828] border border-[#1e273d] flex items-center gap-2.5 text-xs">
        <Search className="w-4 h-4 text-slate-400 shrink-0" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by company name or website URL..."
          className="w-full bg-transparent text-white placeholder-slate-500 focus:outline-none"
        />
      </div>

      {/* Applications Table */}
      <div className="p-4 sm:p-6 rounded-3xl bg-[#111828] border border-[#1e273d] shadow-xl">
        {loading ? (
          <p className="text-xs text-slate-400 text-center py-10">
            Loading company applications...
          </p>
        ) : loadError ? (
          <div className="text-center py-12 space-y-3">
            <p className="text-sm font-semibold text-rose-400">{loadError}</p>
            <p className="text-xs text-slate-400">
              Make sure the latest Backend changes (including <code className="font-mono">/api/companies</code>) are deployed.
            </p>
            <button
              type="button"
              onClick={() => {
                setLoading(true);
                setLoadError('');
                triggerRefresh();
              }}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold"
            >
              Retry
            </button>
          </div>
        ) : filteredCompanies.length === 0 ? (
          <div className="text-center py-12 space-y-2">
            <Briefcase className="w-10 h-10 text-slate-600 mx-auto" />
            <p className="text-sm font-semibold text-white">No company applications yet</p>
            <p className="text-xs text-slate-400">
              Click "Add Company" to save a company name, website URL, and apply date.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-slate-400 font-bold uppercase tracking-wider border-b border-slate-800">
                  <th className="pb-3 pl-2">Company Name</th>
                  <th className="pb-3">Platform</th>
                  <th className="pb-3">Website URL</th>
                  <th className="pb-3">Apply Date</th>
                  <th className="pb-3 text-right pr-2">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredCompanies.map((company) => (
                  <tr key={company._id} className="hover:bg-[#151f33] transition-colors">
                    <td className="py-3.5 pl-2 font-semibold text-white">
                      {company.companyName}
                    </td>
                    <td className="py-3.5">
                      <span className="inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 whitespace-nowrap">
                        {company.platform || 'Company Website'}
                      </span>
                    </td>
                    <td className="py-3.5">
                      {company.websiteUrl ? (
                        <a
                          href={company.websiteUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-indigo-400 hover:text-indigo-300 underline-offset-2 hover:underline max-w-xs truncate"
                        >
                          <Globe className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{company.websiteUrl}</span>
                          <ExternalLink className="w-3 h-3 shrink-0" />
                        </a>
                      ) : (
                        <span className="text-slate-500">—</span>
                      )}
                    </td>
                    <td className="py-3.5 font-mono text-slate-300 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        {company.applyDate
                          ? new Date(company.applyDate).toLocaleDateString('en-IN', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                            })
                          : '—'}
                      </span>
                    </td>
                    <td className="py-3.5 text-right pr-2 space-x-1.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openEditModal(company)}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                        title="Edit"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(company)}
                        className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Company Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-[#0f172a] border border-[#23314d] shadow-2xl p-6 space-y-4 text-xs"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-indigo-400" />
                {editingId ? 'Edit Company Application' : 'Add Company Application'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3.5">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Company Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.companyName}
                  onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                  placeholder="e.g. Google, Microsoft, TCS"
                  className="w-full px-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Apply Platform
                </label>
                <select
                  value={formData.platform}
                  onChange={(e) => setFormData({ ...formData, platform: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-slate-200 focus:outline-none focus:border-indigo-500"
                >
                  {APPLY_PLATFORMS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Website URL
                </label>
                <input
                  type="url"
                  value={formData.websiteUrl}
                  onChange={(e) => setFormData({ ...formData, websiteUrl: e.target.value })}
                  placeholder="https://careers.company.com"
                  className="w-full px-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Apply Date *
                </label>
                <input
                  type="date"
                  required
                  value={formData.applyDate}
                  onChange={(e) => setFormData({ ...formData, applyDate: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white font-semibold shadow-md"
                >
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Save Company'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
