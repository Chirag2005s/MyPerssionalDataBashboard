import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import {
  Shield,
  ShieldAlert,
  Users,
  UserPlus,
  Crown,
  Trash2,
  CheckCircle2,
  Database,
  Lock,
  ArrowRight,
  RefreshCw,
  Search,
  Key,
  Mail,
  User,
} from 'lucide-react';

export const AdminDashboardPage = () => {
  const { isAdmin, user, loginAsAdmin, addToast, triggerRefresh, refreshKey, setAuthModalOpen } = useApp();

  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Add User Form State
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRole, setNewRole] = useState('Backend Developer');
  const [newIsAdmin, setNewIsAdmin] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const fetchAdminData = async () => {
    if (!isAdmin) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [usersRes, statsRes] = await Promise.all([
        api.admin.getUsers(),
        api.admin.getStats(),
      ]);
      if (usersRes?.users) setUsers(usersRes.users);
      if (statsRes?.stats) setStats(statsRes.stats);
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, [isAdmin, refreshKey]);

  // Handle Add User
  const handleAddUser = async (e) => {
    e.preventDefault();
    if (!newName.trim() || !newEmail.trim() || !newPassword.trim()) return;

    setSubmitting(true);
    try {
      await api.admin.addUser({
        name: newName,
        email: newEmail,
        password: newPassword,
        role: newRole,
        isAdmin: newIsAdmin,
      });

      addToast(`User ${newName} created successfully!`, 'success');
      setShowAddForm(false);
      setNewName('');
      setNewEmail('');
      setNewPassword('');
      setNewIsAdmin(false);
      fetchAdminData();
      triggerRefresh();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // Toggle Admin status
  const handleToggleAdminRole = async (targetUser) => {
    try {
      const newStatus = !targetUser.isAdmin;
      await api.admin.updateRole(targetUser._id, {
        isAdmin: newStatus,
        role: newStatus ? 'System Administrator' : 'Developer',
      });
      addToast(
        newStatus
          ? `Promoted ${targetUser.name} to Administrator`
          : `Removed admin privileges for ${targetUser.name}`,
        'info'
      );
      fetchAdminData();
      triggerRefresh();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  // Delete User
  const handleDeleteUser = async (targetUser) => {
    if (targetUser._id === user?._id) {
      addToast('Cannot delete your own active administrator account!', 'error');
      return;
    }
    if (!window.confirm(`Are you sure you want to delete user ${targetUser.name}? All their tasks and projects will be permanently removed.`)) {
      return;
    }

    try {
      await api.admin.deleteUser(targetUser._id);
      addToast(`User ${targetUser.name} deleted`, 'info');
      fetchAdminData();
      triggerRefresh();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  // If user is NOT an admin, display the Access Restricted Guard Screen
  if (!isAdmin) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center p-4 animate-in fade-in duration-200">
        <div className="w-full max-w-md p-8 rounded-3xl bg-[#111828] border border-rose-500/30 text-center space-y-5 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-rose-500 to-purple-600"></div>

          <div className="w-16 h-16 rounded-3xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400 mx-auto shadow-lg shadow-rose-500/10">
            <Lock className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <span className="text-[10px] font-bold tracking-wider uppercase px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30">
              Access Restricted
            </span>
            <h2 className="text-xl font-bold text-white">Administrator Access Required</h2>
            <p className="text-xs text-slate-400 leading-relaxed max-w-sm mx-auto">
              You are currently authenticated as{' '}
              <strong className="text-slate-200 font-semibold">{user?.name || 'Developer'}</strong> (
              <span className="text-indigo-400 font-mono">{user?.role || 'Developer'}</span>).
              Only administrators can access the Admin Dashboard and User Management controls.
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-black/40 border border-white/5 text-left text-xs space-y-1">
            <p className="text-slate-400 text-[11px]">Need admin access?</p>
            <p className="text-slate-200 font-medium">
              Click below to switch to the pre-configured System Administrator account.
            </p>
          </div>

          <button
            onClick={async () => {
              await loginAsAdmin();
            }}
            className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-bold shadow-lg shadow-purple-500/25 flex items-center justify-center gap-2 transition-all group"
          >
            <Crown className="w-4 h-4 text-amber-300 group-hover:scale-110 transition-transform" />
            <span>Sign In as System Administrator</span>
          </button>
        </div>
      </div>
    );
  }

  // Filtered users list
  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      u.role.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-200">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-purple-300 shadow-md">
              <Crown className="w-5 h-5 text-purple-400" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
              Admin Dashboard & User Management
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/40">
                ADMIN ONLY
              </span>
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Full platform governance: provision developer accounts, assign roles, and monitor system health.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => fetchAdminData()}
            className="p-2 rounded-xl bg-[#131b2e] border border-[#212c44] text-slate-400 hover:text-white transition-colors"
            title="Refresh Data"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-semibold shadow-md shadow-purple-500/25 transition-all flex items-center gap-1.5"
          >
            <UserPlus className="w-4 h-4" />
            <span>{showAddForm ? 'Close Form' : 'Add New User'}</span>
          </button>
        </div>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-3xl bg-[#111828] border border-[#1e273d] shadow-lg space-y-1">
          <span className="text-xs text-slate-400 font-medium">Total Platform Users</span>
          <h3 className="text-2xl font-bold text-white font-mono">{stats?.totalUsers ?? users.length}</h3>
          <span className="text-[11px] text-purple-400 font-semibold flex items-center gap-1">
            <Users className="w-3 h-3" /> Registered developers
          </span>
        </div>

        <div className="p-5 rounded-3xl bg-[#111828] border border-[#1e273d] shadow-lg space-y-1">
          <span className="text-xs text-slate-400 font-medium">Administrators</span>
          <h3 className="text-2xl font-bold text-purple-400 font-mono">
            {stats?.totalAdmins ?? users.filter((u) => u.isAdmin).length}
          </h3>
          <span className="text-[11px] text-slate-400 font-medium">Full privileged access</span>
        </div>

        <div className="p-5 rounded-3xl bg-[#111828] border border-[#1e273d] shadow-lg space-y-1">
          <span className="text-xs text-slate-400 font-medium">Platform Tasks Logged</span>
          <h3 className="text-2xl font-bold text-emerald-400 font-mono">{stats?.totalTasks ?? 16}</h3>
          <span className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> Active across users
          </span>
        </div>

        <div className="p-5 rounded-3xl bg-[#111828] border border-[#1e273d] shadow-lg space-y-1">
          <span className="text-xs text-slate-400 font-medium">Database Connection</span>
          <h3 className="text-base font-bold text-emerald-400 font-mono flex items-center gap-1.5 mt-1">
            <Database className="w-4 h-4 text-emerald-400" /> Connected
          </h3>
          <span className="text-[11px] text-slate-400">MongoDB Atlas Shard</span>
        </div>
      </div>

      {/* Add User Drawer / Form Section */}
      {showAddForm && (
        <div className="p-6 rounded-3xl bg-[#131d33] border border-purple-500/40 shadow-2xl space-y-4 animate-in slide-in-from-top-3 duration-200">
          <div className="flex items-center justify-between pb-3 border-b border-slate-700/60">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <UserPlus className="w-4 h-4 text-purple-400" />
              Add New User to DevFlow Platform
            </h3>
            <button
              onClick={() => setShowAddForm(false)}
              className="text-xs text-slate-400 hover:text-white"
            >
              Cancel
            </button>
          </div>

          <form onSubmit={handleAddUser} className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Full Name</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Vikram Mehta"
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#0f172a] border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                <input
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="vikram@devflow.local"
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#0f172a] border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Password</label>
              <div className="relative">
                <Key className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#0f172a] border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Role Title</label>
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#0f172a] border border-slate-700 text-slate-200 focus:outline-none"
              >
                <option value="Backend Developer">Backend Developer</option>
                <option value="Frontend Developer">Frontend Developer</option>
                <option value="Full Stack Developer">Full Stack Developer</option>
                <option value="DevOps Engineer">DevOps Engineer</option>
                <option value="System Administrator">System Administrator</option>
                <option value="Engineering Manager">Engineering Manager</option>
              </select>
            </div>

            <div className="flex items-center gap-3 pt-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newIsAdmin}
                  onChange={(e) => setNewIsAdmin(e.target.checked)}
                  className="w-4 h-4 rounded text-purple-600 focus:ring-0 bg-slate-800 border-slate-700 cursor-pointer"
                />
                <span className="font-semibold text-white">Grant Admin Access</span>
              </label>
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold shadow-md transition-all"
              >
                {submitting ? 'Creating...' : '+ Create User'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Users Directory Table */}
      <div className="p-6 rounded-3xl bg-[#111828] border border-[#1e273d] shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <Users className="w-5 h-5 text-indigo-400" />
            <h3 className="text-sm font-bold text-white">Platform User Directory ({users.length})</h3>
          </div>

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#151f33] border border-slate-700/60 text-xs min-w-[220px]">
            <Search className="w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, email, or role..."
              className="w-full bg-transparent text-white placeholder-slate-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="text-slate-400 font-bold uppercase tracking-wider border-b border-slate-800 pb-2">
                <th className="pb-3 pl-2">User / Identity</th>
                <th className="pb-3">Email</th>
                <th className="pb-3">Role</th>
                <th className="pb-3">Privileges</th>
                <th className="pb-3">Tasks</th>
                <th className="pb-3 text-right pr-2">Manage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredUsers.map((u) => {
                const isCurrentUser = u._id === user?._id;

                return (
                  <tr key={u._id} className="hover:bg-[#151f33] transition-colors">
                    <td className="py-3.5 pl-2">
                      <div className="flex items-center gap-3">
                        <img
                          src={
                            u.avatar ||
                            'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
                          }
                          alt={u.name}
                          className="w-8 h-8 rounded-xl object-cover ring-1 ring-white/10"
                        />
                        <div>
                          <p className="font-bold text-white flex items-center gap-1.5">
                            {u.name}
                            {isCurrentUser && (
                              <span className="text-[9px] px-1.5 py-0.2 rounded bg-indigo-500/20 text-indigo-300 font-mono">
                                YOU
                              </span>
                            )}
                          </p>
                          <span className="text-[10px] text-slate-400 font-mono">
                            ID: {u._id.substring(u._id.length - 6)}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 text-slate-300 font-mono text-[11px]">{u.email}</td>

                    <td className="py-3.5">
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-800 text-slate-200">
                        {u.role}
                      </span>
                    </td>

                    <td className="py-3.5">
                      {u.isAdmin ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/20 text-purple-300 border border-purple-500/40">
                          <Crown className="w-3 h-3 text-purple-400" />
                          ADMIN
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-blue-500/15 text-blue-300 border border-blue-500/30">
                          Developer
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 font-mono text-slate-300">{u.stats?.taskCount ?? 0}</td>

                    <td className="py-3.5 text-right pr-2 space-x-2">
                      <button
                        onClick={() => handleToggleAdminRole(u)}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold transition-all ${
                          u.isAdmin
                            ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                            : 'bg-purple-600/20 text-purple-300 hover:bg-purple-600/30 border border-purple-500/30'
                        }`}
                        title={u.isAdmin ? 'Demote to regular user' : 'Promote to Admin'}
                      >
                        {u.isAdmin ? 'Demote' : 'Make Admin'}
                      </button>

                      {!isCurrentUser && (
                        <button
                          onClick={() => handleDeleteUser(u)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                          title="Delete user"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
