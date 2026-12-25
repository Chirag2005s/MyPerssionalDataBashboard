import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import {
  Code2,
  Mail,
  Key,
  User,
  Eye,
  EyeOff,
  LogIn,
  UserPlus,
  Crown,
  Laptop,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Sparkles,
} from 'lucide-react';

export const LoginPage = () => {
  const { setUser, setToken, loginAsAdmin, loginAsDemo, addToast, triggerRefresh, setCurrentPage } =
    useApp();

  const [activeTab, setActiveTab] = useState('login'); // 'login' | 'register'
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Login form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Register form state
  const [name, setName] = useState('');
  const [role, setRole] = useState('Backend Developer');

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    try {
      const res = await api.auth.login({ email: email.trim(), password });
      if (res?.token) {
        localStorage.setItem('devflow_token', res.token);
        setToken(res.token);
        setUser(res.user);
        setCurrentPage('dashboard');
        addToast(`Welcome back, ${res.user.name}!`, 'success');
        triggerRefresh();
      }
    } catch (err) {
      setErrorMsg(err.message || 'Invalid email or password.');
      addToast(err.message || 'Login failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }
    setLoading(true);
    try {
      const res = await api.auth.register({
        name: name.trim(),
        email: email.trim(),
        password,
        role,
      });
      if (res?.token) {
        localStorage.setItem('devflow_token', res.token);
        setToken(res.token);
        setUser(res.user);
        setCurrentPage('dashboard');
        addToast(`Account created! Welcome, ${res.user.name}`, 'success');
        triggerRefresh();
      }
    } catch (err) {
      setErrorMsg(err.message || 'Failed to create account.');
      addToast(err.message || 'Registration failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoDev = async () => {
    setErrorMsg('');
    setLoading(true);
    const ok = await loginAsDemo();
    if (ok) setCurrentPage('dashboard');
    setLoading(false);
  };

  const handleDemoAdmin = async () => {
    setErrorMsg('');
    setLoading(true);
    const ok = await loginAsAdmin();
    if (ok) setCurrentPage('admin-dashboard');
    setLoading(false);
  };

  return (
    <div className="min-h-[100dvh] w-full bg-[#0a0e17] text-slate-100 flex items-center justify-center p-4 sm:p-6 lg:p-10 relative overflow-x-hidden">
      {/* Subtle Ambient Glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-32 -left-32 w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-blue-600/15 blur-3xl" />
        <div className="absolute -bottom-32 -right-32 w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-purple-600/15 blur-3xl" />
      </div>

      <div className="relative z-10 w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 rounded-3xl bg-[#0f172a]/90 border border-[#1e2940] shadow-2xl overflow-hidden backdrop-blur-xl">
        {/* Left Branding Panel (Desktop) */}
        <div className="hidden lg:flex flex-col justify-between p-10 bg-gradient-to-br from-[#121c33] via-[#0f172a] to-[#171230] border-r border-[#1e2940]">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white shadow-lg shadow-blue-500/25">
              <Code2 className="w-6 h-6 stroke-[2.2]" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white">DevFlow</h1>
              <p className="text-[11px] text-slate-400 font-medium tracking-wider uppercase">
                Plan • Code • Build • Grow
              </p>
            </div>
          </div>

          <div className="space-y-6 my-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Personal Developer Workspace</span>
            </div>
            <h2 className="text-3xl font-bold text-white leading-tight">
              Your daily tasks, projects, and focus — synced everywhere.
            </h2>
            <p className="text-sm text-slate-400 leading-relaxed">
              Manage your coding schedule, track sprint velocity, log Pomodoro deep-work sessions,
              and stay on top of deadlines from desktop or mobile.
            </p>

            <div className="space-y-3 pt-2">
              {[
                'Real-time MongoDB synced tasks & projects',
                'Smart schedule & conflict detection',
                'Focus timer with streak tracking',
                'Mobile-ready responsive interface',
              ].map((item, idx) => (
                <div key={idx} className="flex items-center gap-2.5 text-sm text-slate-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          <p className="text-xs text-slate-500">
            Secure JWT authentication • DevFlow Workspace
          </p>
        </div>

        {/* Right Auth Form Panel (Mobile + Desktop) */}
        <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-10">
          {/* Mobile Brand Header */}
          <div className="flex lg:hidden items-center justify-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white shadow-lg shadow-blue-500/25">
              <Code2 className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white">DevFlow</h1>
              <p className="text-[10px] text-slate-400 font-medium tracking-wider uppercase">
                Plan • Code • Build • Grow
              </p>
            </div>
          </div>

          <div className="mb-6 text-center lg:text-left">
            <h2 className="text-2xl font-bold text-white">
              {activeTab === 'login' ? 'Welcome back' : 'Create your account'}
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              {activeTab === 'login'
                ? 'Sign in to access your developer workspace.'
                : 'Start organizing your coding days in seconds.'}
            </p>
          </div>

          {/* Mode Tabs */}
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-[#131d33] border border-[#22304d] mb-5">
            <button
              type="button"
              onClick={() => {
                setActiveTab('login');
                setErrorMsg('');
              }}
              className={`min-h-[42px] rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-2 ${
                activeTab === 'login'
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-indigo-500/25'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <LogIn className="w-4 h-4" />
              <span>Sign In</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('register');
                setErrorMsg('');
              }}
              className={`min-h-[42px] rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-2 ${
                activeTab === 'register'
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-indigo-500/25'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <UserPlus className="w-4 h-4" />
              <span>Sign Up</span>
            </button>
          </div>

          {/* Inline Error Alert */}
          {errorMsg && (
            <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs sm:text-sm flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Form */}
          <form
            onSubmit={activeTab === 'login' ? handleLogin : handleRegister}
            className="space-y-4"
          >
            {activeTab === 'register' && (
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full min-h-[46px] pl-10 pr-4 py-2.5 rounded-xl bg-[#151f33] border border-slate-700/80 text-base sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  inputMode="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full min-h-[46px] pl-10 pr-4 py-2.5 rounded-xl bg-[#151f33] border border-slate-700/80 text-base sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Key className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete={activeTab === 'login' ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={activeTab === 'login' ? 'Enter your password' : 'Min. 6 characters'}
                  className="w-full min-h-[46px] pl-10 pr-12 py-2.5 rounded-xl bg-[#151f33] border border-slate-700/80 text-base sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-lg text-slate-400 hover:text-white active:bg-slate-800 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {activeTab === 'register' && (
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Role</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl bg-[#151f33] border border-slate-700/80 text-base sm:text-sm text-slate-200 focus:outline-none focus:border-indigo-500"
                >
                  <option value="Backend Developer">Backend Developer</option>
                  <option value="Frontend Developer">Frontend Developer</option>
                  <option value="Full Stack Developer">Full Stack Developer</option>
                  <option value="DevOps Engineer">DevOps Engineer</option>
                  <option value="Engineering Lead">Engineering Lead</option>
                </select>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[48px] py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 active:scale-[0.99] disabled:opacity-60 text-white font-semibold text-sm shadow-lg shadow-indigo-500/25 transition-all flex items-center justify-center gap-2 mt-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{activeTab === 'login' ? 'Signing in...' : 'Creating account...'}</span>
                </>
              ) : (
                <>
                  {activeTab === 'login' ? (
                    <LogIn className="w-4 h-4" />
                  ) : (
                    <UserPlus className="w-4 h-4" />
                  )}
                  <span>{activeTab === 'login' ? 'Sign In to DevFlow' : 'Create Account'}</span>
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="relative flex py-5 items-center">
            <div className="flex-grow border-t border-slate-800" />
            <span className="flex-shrink mx-3 text-[10px] text-slate-500 uppercase font-semibold tracking-wider">
              Quick Access
            </span>
            <div className="flex-grow border-t border-slate-800" />
          </div>

          {/* Mobile-friendly 1-Click Demo Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={loading}
              onClick={handleDemoDev}
              className="min-h-[52px] px-3.5 py-2.5 rounded-2xl bg-blue-500/10 hover:bg-blue-500/20 active:scale-[0.99] border border-blue-500/30 text-left transition-all flex items-center gap-3"
            >
              <div className="w-9 h-9 rounded-xl bg-blue-500/20 flex items-center justify-center shrink-0">
                <Laptop className="w-4 h-4 text-blue-400" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-white truncate">Demo Developer</p>
                <p className="text-[11px] text-blue-300 truncate">Rahul Sharma</p>
              </div>
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={handleDemoAdmin}
              className="min-h-[52px] px-3.5 py-2.5 rounded-2xl bg-purple-500/10 hover:bg-purple-500/20 active:scale-[0.99] border border-purple-500/30 text-left transition-all flex items-center gap-3"
            >
              <div className="w-9 h-9 rounded-xl bg-purple-500/20 flex items-center justify-center shrink-0">
                <Crown className="w-4 h-4 text-purple-400" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-white truncate">Admin Access</p>
                <p className="text-[11px] text-purple-300 truncate">Alex Mercer</p>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
