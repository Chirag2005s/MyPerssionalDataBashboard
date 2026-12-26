import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import {
  Code2,
  Mail,
  Key,
  Eye,
  EyeOff,
  LogIn,
  Crown,
  Laptop,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Clock,
} from 'lucide-react';

export const LoginPage = () => {
  const {
    setUser,
    setToken,
    loginAsAdmin,
    loginAsDemo,
    addToast,
    triggerRefresh,
    setCurrentPage,
    autoLogoutSession,
    resumeFromAutoLogout,
  } = useApp();

  const [secondsLeft, setSecondsLeft] = useState(() =>
    autoLogoutSession
      ? Math.max(0, Math.ceil((autoLogoutSession.expiresAt - Date.now()) / 1000))
      : 0
  );

  useEffect(() => {
    if (!autoLogoutSession) {
      setSecondsLeft(0);
      return;
    }
    const updateCountdown = () => {
      const remaining = Math.max(
        0,
        Math.ceil((autoLogoutSession.expiresAt - Date.now()) / 1000)
      );
      setSecondsLeft(remaining);
    };
    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [autoLogoutSession]);

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Login form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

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
            <h2 className="text-2xl font-bold text-white">Welcome back</h2>
            <p className="text-sm text-slate-400 mt-1">
              Sign in to access your developer workspace.
            </p>
          </div>

          {/* Inline Error Alert */}
          {errorMsg && (
            <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs sm:text-sm flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Auto-Logout Quick Resume Button (auto-disappears after 1 minute) */}
          {autoLogoutSession && secondsLeft > 0 && (
            <div className="mb-5 p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 space-y-2.5">
              <div className="flex items-center justify-between text-xs text-emerald-300">
                <span className="font-semibold">Auto-logged out due to inactivity</span>
                <span className="inline-flex items-center gap-1 font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-500/20">
                  <Clock className="w-3 h-3" />
                  {secondsLeft}s
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  const ok = resumeFromAutoLogout();
                  if (ok) setCurrentPage('dashboard');
                }}
                className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-[0.99] text-white text-sm font-semibold shadow-md transition-all flex items-center justify-center gap-2"
              >
                <LogIn className="w-4 h-4" />
                <span>
                  Continue as {autoLogoutSession.user?.name || 'User'} (No Password)
                </span>
              </button>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-4">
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
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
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

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[48px] py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 active:scale-[0.99] disabled:opacity-60 text-white font-semibold text-sm shadow-lg shadow-indigo-500/25 transition-all flex items-center justify-center gap-2 mt-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  <span>Sign In to DevFlow</span>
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
            {/* <button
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
            </button> */}

            {/* <button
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
            </button> */}
          </div>
        </div>
      </div>
    </div>
  );
};
