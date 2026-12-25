import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('devflow_token') || null);
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [isSidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [theme, setTheme] = useState(localStorage.getItem('devflow_theme') || 'dark');
  const [toasts, setToasts] = useState([]);
  const [refreshKey, setRefreshKey] = useState(0);

  // Modals & Panels
  const [isSearchOpen, setSearchOpen] = useState(false);
  const [isAiModalOpen, setAiModalOpen] = useState(false);
  const [isQuickAddOpen, setQuickAddOpen] = useState(false);
  const [isAuthModalOpen, setAuthModalOpen] = useState(false);
  const [activeFocusTask, setActiveFocusTask] = useState(null);
  const [loadingUser, setLoadingUser] = useState(true);

  // Toast notifications helper
  const addToast = useCallback((message, type = 'info', duration = 3500) => {
    const id = Date.now() + Math.random().toString();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, duration);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const triggerRefresh = useCallback(() => {
    setRefreshKey((k) => k + 1);
  }, []);

  // Theme switcher
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('devflow_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Keyboard shortcut for Cmd+K / Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Initial user auth load
  useEffect(() => {
    const initAuth = async () => {
      setLoadingUser(true);
      try {
        if (token) {
          const res = await api.auth.getMe();
          if (res?.user) {
            setUser(res.user);
            triggerRefresh();
          } else {
            localStorage.removeItem('devflow_token');
            setToken(null);
            setUser(null);
          }
        }
      } catch (err) {
        console.warn('Auth check failed, please sign in:', err.message);
        localStorage.removeItem('devflow_token');
        setToken(null);
        setUser(null);
      } finally {
        setLoadingUser(false);
      }
    };

    initAuth();
  }, [triggerRefresh]);

  const login = async (email, password) => {
    try {
      const res = await api.auth.login({ email, password });
      if (res?.token) {
        localStorage.setItem('devflow_token', res.token);
        setToken(res.token);
        setUser(res.user);
        addToast(`Welcome back, ${res.user.name}!`, 'success');
        triggerRefresh();
        return true;
      }
    } catch (err) {
      addToast(err.message, 'error');
      return false;
    }
  };

  const loginAsAdmin = async () => {
    try {
      const res = await api.auth.demoAdminLogin();
      if (res?.token) {
        localStorage.setItem('devflow_token', res.token);
        setToken(res.token);
        setUser(res.user);
        addToast(`Signed in as Administrator: ${res.user.name}`, 'success');
        triggerRefresh();
        return true;
      }
    } catch (err) {
      addToast(err.message, 'error');
      return false;
    }
  };

  const loginAsDemo = async () => {
    try {
      const res = await api.auth.demoLogin();
      if (res?.token) {
        localStorage.setItem('devflow_token', res.token);
        setToken(res.token);
        setUser(res.user);
        addToast(`Signed in as Developer: ${res.user.name}`, 'success');
        triggerRefresh();
        return true;
      }
    } catch (err) {
      addToast(err.message, 'error');
      return false;
    }
  };

  const logout = useCallback(async (reason) => {
    try {
      await api.auth.logout();
    } catch (err) {
      // ignore
    }
    localStorage.removeItem('devflow_token');
    setToken(null);
    setUser(null);
    addToast(
      typeof reason === 'string' && reason
        ? reason
        : 'Logged out successfully',
      'info'
    );
  }, [addToast]);

  // Auto logout after 15 minutes of inactivity
  useEffect(() => {
    if (!user) return;

    const INACTIVITY_TIMEOUT_MS = 10 * 60 * 1000;
    let inactivityTimer;

    const resetTimer = () => {
      clearTimeout(inactivityTimer);
      inactivityTimer = setTimeout(() => {
        logout('Logged out automatically due to 15 minutes of inactivity');
      }, INACTIVITY_TIMEOUT_MS);
    };

    const activityEvents = [
      'mousemove',
      'mousedown',
      'keydown',
      'scroll',
      'touchstart',
      'click',
    ];

    activityEvents.forEach((eventName) => {
      window.addEventListener(eventName, resetTimer, { passive: true });
    });

    resetTimer();

    return () => {
      clearTimeout(inactivityTimer);
      activityEvents.forEach((eventName) => {
        window.removeEventListener(eventName, resetTimer);
      });
    };
  }, [user, logout]);

  const isAdmin = Boolean(
    user?.isAdmin || user?.role === 'Admin' || user?.role === 'System Administrator'
  );

  return (
    <AppContext.Provider
      value={{
        user,
        setUser,
        token,
        setToken,
        login,
        loginAsAdmin,
        loginAsDemo,
        logout,
        isAdmin,
        currentPage,
        setCurrentPage,
        isSidebarCollapsed,
        setSidebarCollapsed,
        theme,
        toggleTheme,
        toasts,
        addToast,
        removeToast,
        refreshKey,
        triggerRefresh,
        isSearchOpen,
        setSearchOpen,
        isAiModalOpen,
        setAiModalOpen,
        isQuickAddOpen,
        setQuickAddOpen,
        isAuthModalOpen,
        setAuthModalOpen,
        activeFocusTask,
        setActiveFocusTask,
        loadingUser,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};
