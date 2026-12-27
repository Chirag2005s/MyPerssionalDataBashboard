import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Sidebar } from './components/Sidebar';
import { TopNavbar } from './components/TopNavbar';
import { ToastContainer } from './components/ToastContainer';
import { SearchPalette } from './components/SearchPalette';
import { AiPlannerModal } from './components/AiPlannerModal';
import { AuthModal } from './components/AuthModal';

// Pages
import { DashboardPage } from './pages/DashboardPage';
import { MyDayPage } from './pages/MyDayPage';
import { TasksPage } from './pages/TasksPage';
import { CalendarPage } from './pages/CalendarPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { FocusTimerPage } from './pages/FocusTimerPage';
import { RoadmapsPage } from './pages/RoadmapsPage';
import { NotesPage } from './pages/NotesPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { SettingsPage } from './pages/SettingsPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { CompaniesPage } from './pages/CompaniesPage';
import { LoginPage } from './pages/LoginPage';

const MainContent = () => {
  const { currentPage, isSidebarCollapsed, loadingUser, user } = useApp();

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <DashboardPage />;
      case 'my-day':
        return <MyDayPage />;
      case 'tasks':
        return <TasksPage />;
      case 'calendar':
        return <CalendarPage />;
      case 'projects':
        return <ProjectsPage />;
      case 'companies':
        return <CompaniesPage />;
      case 'focus':
        return <FocusTimerPage />;
      case 'roadmaps':
        return <RoadmapsPage />;
      case 'notes':
        return <NotesPage />;
      case 'analytics':
        return <AnalyticsPage />;
      case 'notifications':
        return <NotificationsPage />;
      case 'settings':
        return <SettingsPage />;
      case 'admin-dashboard':
        return <AdminDashboardPage />;
      default:
        return <DashboardPage />;
    }
  };

  if (loadingUser) {
    return (
      <div className="min-h-[100dvh] bg-[#0a0e17] text-slate-300 flex items-center justify-center p-6 text-sm">
        Loading your workspace...
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <LoginPage />
        <ToastContainer />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0e17] text-slate-100 flex flex-col font-sans transition-all duration-300">
      {/* Collapsible Sidebar */}
      <Sidebar />

      {/* Top Navbar */}
      <TopNavbar />

      {/* Main Page Body */}
      <main
        className={`pt-24 px-4 sm:px-6 lg:px-8 pb-8 transition-all duration-300 ${
          isSidebarCollapsed ? 'ml-20' : 'ml-64'
        }`}
      >
        <div className="w-full mx-auto">
          {loadingUser ? (
            <div className="flex items-center justify-center min-h-[60vh] text-sm text-slate-400">
              Loading your workspace...
            </div>
          ) : (
            <div
              key={currentPage}
              className="page-transition"
            >
              {renderPage()}
            </div>
          )}
        </div>
      </main>

      {/* Global Utilities & Modals */}
      <ToastContainer />
      <SearchPalette />
      <AiPlannerModal />
      <AuthModal />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
}
