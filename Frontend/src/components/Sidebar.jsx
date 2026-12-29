import React from 'react';
import { useApp } from '../context/AppContext';
import {
  LayoutDashboard,
  CalendarDays,
  CheckSquare,
  Calendar,
  FolderGit2,
  Timer,
  Layers,
  BarChart3,
  Bell,
  Settings,
  ChevronLeft,
  ChevronRight,
  Code2,
  Terminal,
  Sparkles,
  Shield,
  Crown,
  Briefcase,
} from 'lucide-react';

export const Sidebar = () => {
  const {
    currentPage,
    setCurrentPage,
    isSidebarCollapsed,
    setSidebarCollapsed,
    setAiModalOpen,
    isAdmin,
    unreadCount,
  } = useApp();

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'my-day', label: 'My Day', icon: CalendarDays },
    { id: 'tasks', label: 'Tasks', icon: CheckSquare },
    { id: 'calendar', label: 'Calendar', icon: Calendar },
    { id: 'projects', label: 'Projects', icon: FolderGit2 },
    { id: 'companies', label: 'Apply Companies', icon: Briefcase },
    { id: 'focus', label: 'Focus Timer', icon: Timer },
    { id: 'roadmaps', label: 'Learning Roadmaps', icon: Layers },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    {
      id: 'notifications',
      label: 'Notifications',
      icon: Bell,
      badge: unreadCount > 0 ? (unreadCount > 99 ? '99+' : unreadCount) : null,
    },
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'admin-dashboard', label: 'Admin Panel', icon: Shield, adminBadge: true },
  ];

  return (
    <aside
      className={`fixed top-0 left-0 h-screen z-30 transition-all duration-300 flex flex-col justify-between 
        ${isSidebarCollapsed ? 'w-20' : 'w-64'} 
        bg-[#0d121f] border-r border-[#1e2638] text-slate-300 select-none`}
    >
      {/* Top Header & Brand */}
      <div>
        <div className="flex items-center justify-between px-5 py-5 border-b border-[#1b2234]">
          <div
            className="flex items-center gap-3 cursor-pointer group"
            onClick={() => setCurrentPage('dashboard')}
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white shadow-lg shadow-blue-500/25 group-hover:scale-105 transition-transform">
              <Code2 className="w-6 h-6 stroke-[2.2]" />
            </div>
            {!isSidebarCollapsed && (
              <div className="overflow-hidden">
                <span className="text-xl font-bold tracking-tight text-white flex items-center gap-1.5">
                  DevFlow
                </span>
                <p className="text-[10px] text-slate-400 font-medium tracking-wider uppercase">
                  Plan • Code • Build • Grow
                </p>
              </div>
            )}
          </div>

          <button
            onClick={() => setSidebarCollapsed(!isSidebarCollapsed)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/60 transition-colors"
            title={isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isSidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="p-3 space-y-1 mt-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setCurrentPage(item.id)}
                className={`w-full flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all group relative ${
                  isActive
                    ? 'bg-gradient-to-r from-blue-600/90 to-indigo-600 text-white shadow-md shadow-indigo-500/20 font-semibold'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/40'
                }`}
                title={isSidebarCollapsed ? item.label : undefined}
              >
                <Icon
                  className={`w-5 h-5 flex-shrink-0 transition-transform group-hover:scale-110 ${
                    isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'
                  }`}
                />
                {!isSidebarCollapsed && (
                  <span className="truncate flex-1 text-left">{item.label}</span>
                )}

                {item.badge && (
                  <span
                    className={`flex items-center justify-center text-[11px] font-bold rounded-full ${
                      isSidebarCollapsed
                        ? 'absolute top-1.5 right-1.5 w-4 h-4 bg-rose-500 text-white'
                        : 'px-2 py-0.5 bg-rose-500 text-white'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}

                {item.adminBadge && !isSidebarCollapsed && (
                  <span className="px-1.5 py-0.5 text-[9px] font-extrabold rounded-md bg-purple-500/20 text-purple-300 border border-purple-500/30 font-mono">
                    ADMIN
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Promo / Motivation Card */}
      {!isSidebarCollapsed ? (
        <div className="p-4 m-3 rounded-2xl bg-gradient-to-b from-[#131b2f] to-[#0f1729] border border-[#212b43] text-center shadow-lg relative overflow-hidden">
          <div className="w-10 h-10 mx-auto rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400 mb-2.5">
            <Terminal className="w-5 h-5" />
          </div>
          <h4 className="text-sm font-semibold text-white">Better habits</h4>
          <p className="text-xs text-slate-400 mt-0.5">Build better code</p>
          <button
            onClick={() => setAiModalOpen(true)}
            className="mt-3.5 w-full py-2 px-3 text-xs font-semibold rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 transition-all flex items-center justify-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            Keep going! 🚀
          </button>
        </div>
      ) : (
        <div className="p-3 text-center">
          <button
            onClick={() => setAiModalOpen(true)}
            className="w-10 h-10 mx-auto rounded-xl bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 flex items-center justify-center hover:scale-105 transition-all"
            title="AI Daily Planner"
          >
            <Sparkles className="w-5 h-5" />
          </button>
        </div>
      )}
    </aside>
  );
};
