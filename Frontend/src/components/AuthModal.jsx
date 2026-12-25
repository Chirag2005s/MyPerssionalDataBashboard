import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import {
  Shield,
  User,
  Key,
  Mail,
  UserPlus,
  LogIn,
  X,
  CheckCircle2,
  AlertCircle,
  Crown,
  Laptop,
} from 'lucide-react';

export const AuthModal = () => {
  const {
    isAuthModalOpen,
    setAuthModalOpen,
    setUser,
    setToken,
    user,
    isAdmin,
    loginAsAdmin,
    loginAsDemo,
    addToast,
    triggerRefresh,
    setCurrentPage,
  } = useApp();

  const [activeTab, setActiveTab] = useState('login'); // 'login' | 'add-user'

  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  // Add User / Register form state
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRole, setNewRole] = useState('Backend Developer');
  const [newIsAdmin, setNewIsAdmin] = useState(false);
  const [registerLoading, setRegisterLoading] = useState(false);

  if (!isAuthModalOpen) return null;

  const handleManualLogin = async (e) => {
    e.preventDefault();
    setLoginLoading(true);
    try {
      const res = await api.auth.login({ email: loginEmail, password: loginPassword });
      if (res?.token) {
        localStorage.setItem('devflow_token', res.token);
        setToken(res.token);
        setUser(res.user);
        addToast(`Signed in successfully as ${res.user.name}`, 'success');
        setAuthModalOpen(false);
        triggerRefresh();
      }
    } catch (err) {
      addToast(err.message || 'Login failed. Check your email and password.', 'error');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    setRegisterLoading(true);
    try {
      // If current user is admin, can use admin.addUser endpoint, or public register
      let res;
      if (isAdmin) {
        res = await api.admin.addUser({
          name: newName,
          email: newEmail,
          password: newPassword,
          role: newRole,
          isAdmin: newIsAdmin,
        });
        addToast(`User ${newName} created successfully!`, 'success');
      } else {
        res = await api.auth.register({
          name: newName,
          email: newEmail,
          password: newPassword,
          role: newRole,
        });
        if (res?.token) {
          localStorage.setItem('devflow_token', res.token);
          setToken(res.token);
          setUser(res.user);
          addToast(`Account created! Welcome, ${res.user.name}`, 'success');
        }
      }

      setAuthModalOpen(false);
      setNewName('');
      setNewEmail('');
      setNewPassword('');
      triggerRefresh();
    } catch (err) {
      addToast(err.message || 'Failed to create user', 'error');
    } finally {
      setRegisterLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="w-full max-w-md rounded-3xl bg-[#0f172a] border border-[#23314d] shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-[#121c32]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/25">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">DevFlow Access & Roles</h3>
              <p className="text-xs text-slate-400">
                {user ? `Currently: ${user.name} (${user.role})` : 'Sign in or create account'}
              </p>
            </div>
          </div>
          <button
            onClick={() => setAuthModalOpen(false)}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-slate-800 bg-[#0d1424] px-6 pt-3">
          <button
            onClick={() => setActiveTab('login')}
            className={`pb-3 px-4 text-xs font-semibold border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'login'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" />
            Sign In / Switch User
          </button>
          <button
            onClick={() => setActiveTab('add-user')}
            className={`pb-3 px-4 text-xs font-semibold border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'add-user'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            Add New User
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4 text-xs">
          {activeTab === 'login' && (
            <div className="space-y-4">
              {/* Quick Switch Profiles */}
              <div>
                <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  1-Click Role Switcher
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={async () => {
                      await loginAsAdmin();
                      setAuthModalOpen(false);
                      setCurrentPage('admin-dashboard');
                    }}
                    className="p-3 rounded-2xl bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 text-left transition-all group"
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <Crown className="w-4 h-4 text-purple-400 group-hover:scale-110 transition-transform" />
                      <span className="font-bold text-white text-xs">Admin Access</span>
                    </div>
                    <p className="text-[10px] text-purple-300">Alex Mercer</p>
                    <p className="text-[9px] text-slate-400">Full platform & user control</p>
                  </button>

                  <button
                    type="button"
                    onClick={async () => {
                      await loginAsDemo();
                      setAuthModalOpen(false);
                      setCurrentPage('dashboard');
                    }}
                    className="p-3 rounded-2xl bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/30 text-left transition-all group"
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <Laptop className="w-4 h-4 text-blue-400 group-hover:scale-110 transition-transform" />
                      <span className="font-bold text-white text-xs">Developer</span>
                    </div>
                    <p className="text-[10px] text-blue-300">Rahul Sharma</p>
                    <p className="text-[9px] text-slate-400">Personal DevFlow workspace</p>
                  </button>
                </div>
              </div>

              <div className="relative flex py-1 items-center">
                <div className="flex-grow border-t border-slate-800"></div>
                <span className="flex-shrink mx-3 text-[10px] text-slate-500 uppercase font-semibold">
                  Or login with credentials
                </span>
                <div className="flex-grow border-t border-slate-800"></div>
              </div>

              {/* Manual Login Form */}
              <form onSubmit={handleManualLogin} className="space-y-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Email</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                    <input
                      type="email"
                      required
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="admin@devflow.local or rahul@devflow.local"
                      className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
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
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loginLoading}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold shadow-md shadow-indigo-500/25 transition-all mt-2"
                >
                  {loginLoading ? 'Authenticating...' : 'Sign In to DevFlow'}
                </button>
              </form>
            </div>
          )}

          {activeTab === 'add-user' && (
            <form onSubmit={handleAddUser} className="space-y-3">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g. Priya Patel"
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                  <input
                    type="email"
                    required
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="priya@company.com"
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Initial Password</label>
                <div className="relative">
                  <Key className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Min. 6 characters"
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Developer Role</label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#151f33] border border-slate-700 text-slate-200 focus:outline-none"
                >
                  <option value="Backend Developer">Backend Developer</option>
                  <option value="Frontend Developer">Frontend Developer</option>
                  <option value="Full Stack Developer">Full Stack Developer</option>
                  <option value="DevOps Engineer">DevOps Engineer</option>
                  <option value="System Administrator">System Administrator</option>
                  <option value="Engineering Lead">Engineering Lead</option>
                </select>
              </div>

              {/* Admin Privileges Toggle */}
              <div className="p-3 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-between">
                <div>
                  <span className="font-bold text-white text-xs flex items-center gap-1.5">
                    <Crown className="w-3.5 h-3.5 text-purple-400" />
                    Admin Privileges
                  </span>
                  <p className="text-[10px] text-slate-400">
                    Grants access to the exclusive Admin Dashboard
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={newIsAdmin}
                  onChange={(e) => setNewIsAdmin(e.target.checked)}
                  className="w-4 h-4 rounded text-purple-600 focus:ring-0 bg-slate-800 border-slate-700 cursor-pointer"
                />
              </div>

              <button
                type="submit"
                disabled={registerLoading}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold shadow-md shadow-purple-500/25 transition-all mt-2"
              >
                {registerLoading ? 'Creating User...' : 'Add User & Initialize Workspace'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
