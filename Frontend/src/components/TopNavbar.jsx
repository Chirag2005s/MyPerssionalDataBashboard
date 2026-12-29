import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { clearApiCache } from '../services/api';
import {
  Search,
  Sun,
  Moon,
  Bell,
  User,
  LogOut,
  Settings,
  Sparkles,
  Command,
  ChevronDown,
  RefreshCw,
} from 'lucide-react';

export const TopNavbar = () => {
  const {
    user,
    logout,
    theme,
    toggleTheme,
    setCurrentPage,
    setSearchOpen,
    setAiModalOpen,
    setAuthModalOpen,
    isSidebarCollapsed,
    isAdmin,
    loginAsAdmin,
    loginAsDemo,
    triggerRefresh,
    addToast,
    unreadCount,
  } = useApp();

  const [isProfileMenuOpen, setProfileMenuOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefreshData = () => {
    setIsRefreshing(true);
    clearApiCache();
    triggerRefresh();
    addToast('Data refreshed', 'success');
    setTimeout(() => setIsRefreshing(false), 600);
  };

  return (
    <header
      className={`fixed top-0 right-0 z-20 h-20 transition-all duration-300 flex items-center justify-between px-8 border-b border-[#1b2234] bg-[#0b0f19]/80 backdrop-blur-md ${
        isSidebarCollapsed ? 'left-20' : 'left-64'
      }`}
    >
      {/* Global Search Bar */}
      <div className="flex-1 max-w-xl">
        <div
          onClick={() => setSearchOpen(true)}
          className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-[#111827]/70 border border-[#1f293d] hover:border-indigo-500/50 cursor-pointer text-slate-400 text-sm transition-all shadow-inner group"
        >
          <div className="flex items-center gap-3">
            <Search className="w-4 h-4 text-slate-400 group-hover:text-indigo-400 transition-colors" />
            <span className="text-slate-400 text-xs sm:text-sm">Search tasks, projects, notes...</span>
          </div>
          <div className="hidden sm:flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#1a2337] border border-slate-700/60 text-[11px] font-mono text-slate-400">
            <Command className="w-3 h-3" />
            <span>K</span>
          </div>
        </div>
      </div>

      {/* Right Action Icons & Profile */}
      <div className="flex items-center gap-3 sm:gap-4 ml-6">
        {/* AI Quick Button */}
        <button
          onClick={() => setAiModalOpen(true)}
          className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-indigo-500/10 to-purple-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-medium hover:bg-indigo-500/20 transition-all"
        >
          <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
          <span>AI Planner</span>
        </button>

        {/* Data Refresh Button */}
        <button
          onClick={handleRefreshData}
          className="p-2.5 rounded-xl bg-[#111827]/80 border border-[#1f293d] text-slate-400 hover:text-indigo-400 hover:border-slate-600 transition-all"
          title="Refresh data"
          aria-label="Refresh data"
        >
          <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-indigo-400' : ''}`} />
        </button>

        {/* Theme Toggle Switch */}
        <button
          onClick={toggleTheme}
          className="p-2.5 rounded-xl bg-[#111827]/80 border border-[#1f293d] text-slate-400 hover:text-amber-400 hover:border-slate-600 transition-all"
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Notification Bell with Badge */}
        <button
          onClick={() => setCurrentPage('notifications')}
          className="p-2.5 rounded-xl bg-[#111827]/80 border border-[#1f293d] text-slate-400 hover:text-white hover:border-slate-600 transition-all relative"
          title="Notifications"
        >
          <Bell className="w-4 h-4" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </button>

        {/* User Profile Pill */}
        <div className="relative">
          <button
            onClick={() => setProfileMenuOpen(!isProfileMenuOpen)}
            className={`flex items-center gap-3 p-1.5 pl-2 pr-3 rounded-2xl border transition-all group ${
              isAdmin
                ? 'bg-[#18152e]/90 hover:bg-[#201c3d] border-purple-500/40'
                : 'bg-[#111828]/80 hover:bg-[#162033] border-[#1f293d] hover:border-slate-600'
            }`}
          >
            <img
              src={user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
              alt={user?.name || 'Rahul Sharma'}
              className="w-9 h-9 rounded-xl object-cover ring-2 ring-indigo-500/30"
            />
            <div className="text-left hidden lg:block">
              <div className="flex items-center gap-1.5">
                <p className="text-xs font-semibold text-slate-100 group-hover:text-white transition-colors">
                  {user?.name || 'Rahul Sharma'}
                </p>
                {isAdmin ? (
                  <span className="text-[9px] font-extrabold px-1.5 py-0.2 rounded bg-purple-500/30 text-purple-200 border border-purple-400/40">
                    ADMIN
                  </span>
                ) : (
                  <span className="text-[9px] font-semibold px-1.5 py-0.2 rounded bg-blue-500/20 text-blue-300">
                    DEV
                  </span>
                )}
              </div>
              <p className="text-[10px] text-slate-400 font-medium">
                {user?.role || 'Backend Developer'}
              </p>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden lg:block" />
          </button>

          {/* Profile Dropdown */}
          {isProfileMenuOpen && (
            <div
              className="absolute right-0 mt-2 w-56 rounded-2xl bg-[#101726] border border-[#222c42] shadow-2xl p-2 z-50 text-slate-300 animate-in fade-in zoom-in-95 duration-150"
              onMouseLeave={() => setProfileMenuOpen(false)}
            >
              <div className="px-3 py-2 border-b border-slate-800/80 mb-1">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-white">{user?.name || 'Rahul Sharma'}</p>
                  {isAdmin && (
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300">
                      ADMIN
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-400 truncate">{user?.email || 'rahul@devflow.local'}</p>
              </div>

              {/* Login / Switch Account Modal Opener */}
              <button
                onClick={() => {
                  setAuthModalOpen(true);
                  setProfileMenuOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold rounded-xl bg-indigo-600/15 hover:bg-indigo-600/25 text-indigo-300 transition-colors text-left mb-1"
              >
                <span>🔑 Switch Account / Add User</span>
              </button>

              {/* Admin Panel Direct Link */}
              <button
                onClick={() => {
                  setCurrentPage('admin-dashboard');
                  setProfileMenuOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-xl hover:bg-purple-500/15 text-purple-300 transition-colors text-left"
              >
                <span>🛡️ Admin Dashboard</span>
              </button>

              {/* Quick Role Switcher */}
              {!isAdmin ? (
                <button
                  onClick={async () => {
                    await loginAsAdmin();
                    setProfileMenuOpen(false);
                    setCurrentPage('admin-dashboard');
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-xl hover:bg-slate-800/60 hover:text-white transition-colors text-left"
                >
                  <span>👑 Switch to Admin Account</span>
                </button>
              ) : (
                <button
                  onClick={async () => {
                    await loginAsDemo();
                    setProfileMenuOpen(false);
                    setCurrentPage('dashboard');
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-xl hover:bg-slate-800/60 hover:text-white transition-colors text-left"
                >
                  <span>💻 Switch to Rahul (Dev)</span>
                </button>
              )}

              <button
                onClick={() => {
                  setCurrentPage('settings');
                  setProfileMenuOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-xl hover:bg-slate-800/60 hover:text-white transition-colors text-left"
              >
                <Settings className="w-3.5 h-3.5 text-slate-400" />
                Workspace Settings
              </button>

              <button
                onClick={() => {
                  logout();
                  setProfileMenuOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-xl text-rose-400 hover:bg-rose-500/10 transition-colors text-left"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
