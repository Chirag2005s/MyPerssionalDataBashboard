// Unified DevFlow API Client
const BASE_URL =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
    ? '/api'
    : 'https://myperssionaldatabashboard.onrender.com/api';

const getHeaders = () => {
  const token = localStorage.getItem('devflow_token');
  const headers = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

const handleResponse = async (response) => {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || `Request failed with status ${response.status}`);
  }
  return data;
};

// Lightweight in-memory GET cache & in-flight deduplication for fast page switching
const CACHE_TTL_MS = 30 * 1000;
const getCache = new Map();
const inFlightRequests = new Map();

export const clearApiCache = () => {
  getCache.clear();
  inFlightRequests.clear();
};

const cachedFetch = (url, options = {}) => {
  const method = (options.method || 'GET').toUpperCase();
  if (method !== 'GET') {
    clearApiCache();
    return fetch(url, options).then(handleResponse);
  }

  const token = localStorage.getItem('devflow_token') || '';
  const cacheKey = `${token}:${url}`;
  const cached = getCache.get(cacheKey);
  if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
    return Promise.resolve(cached.data);
  }

  if (inFlightRequests.has(cacheKey)) {
    return inFlightRequests.get(cacheKey);
  }

  const reqPromise = fetch(url, options)
    .then(handleResponse)
    .then((data) => {
      getCache.set(cacheKey, { data, ts: Date.now() });
      inFlightRequests.delete(cacheKey);
      return data;
    })
    .catch((err) => {
      inFlightRequests.delete(cacheKey);
      throw err;
    });

  inFlightRequests.set(cacheKey, reqPromise);
  return reqPromise;
};

export const api = {
  // Auth
  auth: {
    login: (credentials) => {
      clearApiCache();
      return fetch(`${BASE_URL}/auth/login`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(credentials),
      }).then(handleResponse);
    },
    register: (userData) => {
      clearApiCache();
      return fetch(`${BASE_URL}/auth/register`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(userData),
      }).then(handleResponse);
    },
    logout: () => {
      clearApiCache();
      return fetch(`${BASE_URL}/auth/logout`, {
        method: 'POST',
        headers: getHeaders(),
      }).then(handleResponse);
    },
    demoLogin: () => {
      clearApiCache();
      return fetch(`${BASE_URL}/auth/demo`, {
        method: 'POST',
        headers: getHeaders(),
      }).then(handleResponse);
    },
    demoAdminLogin: () => {
      clearApiCache();
      return fetch(`${BASE_URL}/auth/demo-admin`, {
        method: 'POST',
        headers: getHeaders(),
      }).then(handleResponse);
    },
    getMe: () =>
      cachedFetch(`${BASE_URL}/auth/me`, {
        headers: getHeaders(),
      }),
    updateProfile: (profileData) =>
      cachedFetch(`${BASE_URL}/auth/profile`, {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify(profileData),
      }),
  },

  // Admin
  admin: {
    getUsers: () =>
      cachedFetch(`${BASE_URL}/admin/users`, { headers: getHeaders() }),
    addUser: (userData) =>
      cachedFetch(`${BASE_URL}/admin/users`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(userData),
      }),
    updateRole: (id, data) =>
      cachedFetch(`${BASE_URL}/admin/users/${id}/role`, {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify(data),
      }),
    deleteUser: (id) =>
      cachedFetch(`${BASE_URL}/admin/users/${id}`, {
        method: 'DELETE',
        headers: getHeaders(),
      }),
    getStats: () =>
      cachedFetch(`${BASE_URL}/admin/stats`, { headers: getHeaders() }),
  },

  // Tasks
  tasks: {
    getTasks: (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return cachedFetch(`${BASE_URL}/tasks?${query}`, { headers: getHeaders() });
    },
    createTask: (taskData) =>
      cachedFetch(`${BASE_URL}/tasks`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(taskData),
      }),
    updateTask: (id, updates) =>
      cachedFetch(`${BASE_URL}/tasks/${id}`, {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify(updates),
      }),
    deleteTask: (id) =>
      cachedFetch(`${BASE_URL}/tasks/${id}`, {
        method: 'DELETE',
        headers: getHeaders(),
      }),
    bulkUpdate: (data) =>
      cachedFetch(`${BASE_URL}/tasks/bulk`, {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify(data),
      }),
  },

  // Schedule
  schedule: {
    getUsers: () =>
      cachedFetch(`${BASE_URL}/schedule/users`, { headers: getHeaders() }),
    getSchedule: (dateOrRange) => {
      if (typeof dateOrRange === 'string' && dateOrRange) {
        return cachedFetch(`${BASE_URL}/schedule?date=${dateOrRange}`, { headers: getHeaders() });
      }
      if (dateOrRange && typeof dateOrRange === 'object') {
        const query = new URLSearchParams(dateOrRange).toString();
        return cachedFetch(`${BASE_URL}/schedule?${query}`, { headers: getHeaders() });
      }
      return cachedFetch(`${BASE_URL}/schedule`, { headers: getHeaders() });
    },
    createEvent: (eventData) =>
      cachedFetch(`${BASE_URL}/schedule`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(eventData),
      }),
    updateEvent: (id, updates) =>
      cachedFetch(`${BASE_URL}/schedule/${id}`, {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify(updates),
      }),
    deleteEvent: (id) =>
      cachedFetch(`${BASE_URL}/schedule/${id}`, {
        method: 'DELETE',
        headers: getHeaders(),
      }),
  },

  // Projects
  projects: {
    getProjects: () =>
      cachedFetch(`${BASE_URL}/projects`, { headers: getHeaders() }),
    createProject: (data) =>
      cachedFetch(`${BASE_URL}/projects`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(data),
      }),
    getProjectById: (id) =>
      cachedFetch(`${BASE_URL}/projects/${id}`, { headers: getHeaders() }),
    updateProject: (id, updates) =>
      cachedFetch(`${BASE_URL}/projects/${id}`, {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify(updates),
      }),
    deleteProject: (id) =>
      cachedFetch(`${BASE_URL}/projects/${id}`, {
        method: 'DELETE',
        headers: getHeaders(),
      }),
  },

  // Focus Sessions
  focus: {
    getSessions: (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return cachedFetch(`${BASE_URL}/focus-sessions?${query}`, { headers: getHeaders() });
    },
    recordSession: (data) =>
      cachedFetch(`${BASE_URL}/focus-sessions`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(data),
      }),
    getFocusStats: () =>
      cachedFetch(`${BASE_URL}/focus-sessions/stats`, { headers: getHeaders() }),
  },

  // Roadmaps
  roadmaps: {
    getRoadmaps: () =>
      cachedFetch(`${BASE_URL}/roadmaps`, { headers: getHeaders() }),
    createRoadmap: (data) =>
      cachedFetch(`${BASE_URL}/roadmaps`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(data),
      }),
    updateRoadmap: (id, updates) =>
      cachedFetch(`${BASE_URL}/roadmaps/${id}`, {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify(updates),
      }),
    deleteRoadmap: (id) =>
      cachedFetch(`${BASE_URL}/roadmaps/${id}`, {
        method: 'DELETE',
        headers: getHeaders(),
      }),
  },

  // Notes
  notes: {
    getNotes: (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return cachedFetch(`${BASE_URL}/notes?${query}`, { headers: getHeaders() });
    },
    createNote: (data) =>
      cachedFetch(`${BASE_URL}/notes`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(data),
      }),
    updateNote: (id, updates) =>
      cachedFetch(`${BASE_URL}/notes/${id}`, {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify(updates),
      }),
    deleteNote: (id) =>
      cachedFetch(`${BASE_URL}/notes/${id}`, {
        method: 'DELETE',
        headers: getHeaders(),
      }),
  },

  // Analytics
  analytics: {
    getOverviewStats: () =>
      cachedFetch(`${BASE_URL}/analytics/overview`, { headers: getHeaders() }),
    getWeeklyAnalytics: () =>
      cachedFetch(`${BASE_URL}/analytics/weekly`, { headers: getHeaders() }),
  },

  // Notifications
  notifications: {
    getNotifications: () =>
      cachedFetch(`${BASE_URL}/notifications`, { headers: getHeaders() }),
    markAsRead: (id) =>
      cachedFetch(`${BASE_URL}/notifications/${id}/read`, {
        method: 'PATCH',
        headers: getHeaders(),
      }),
    markAllAsRead: () =>
      cachedFetch(`${BASE_URL}/notifications/read-all`, {
        method: 'PATCH',
        headers: getHeaders(),
      }),
    clearNotifications: () =>
      cachedFetch(`${BASE_URL}/notifications`, {
        method: 'DELETE',
        headers: getHeaders(),
      }),
  },

  // Company Applications
  companies: {
    getCompanies: () =>
      cachedFetch(`${BASE_URL}/companies`, { headers: getHeaders() }),
    createCompany: (data) =>
      cachedFetch(`${BASE_URL}/companies`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(data),
      }),
    updateCompany: (id, updates) =>
      cachedFetch(`${BASE_URL}/companies/${id}`, {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify(updates),
      }),
    deleteCompany: (id) =>
      cachedFetch(`${BASE_URL}/companies/${id}`, {
        method: 'DELETE',
        headers: getHeaders(),
      }),
  },

  // AI Daily Planner
  ai: {
    planDay: (data) =>
      fetch(`${BASE_URL}/ai/plan-day`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(data),
      }).then(handleResponse),
    summarizeDay: (data) =>
      fetch(`${BASE_URL}/ai/summarize-day`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(data),
      }).then(handleResponse),
  },
};
