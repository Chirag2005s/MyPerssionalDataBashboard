// Unified DevFlow API Client
const BASE_URL = 'https://myperssionaldatabashboard.onrender.com/api';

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

export const api = {
  // Auth
  auth: {
    login: (credentials) =>
      fetch(`${BASE_URL}/auth/login`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(credentials),
      }).then(handleResponse),
    register: (userData) =>
      fetch(`${BASE_URL}/auth/register`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(userData),
      }).then(handleResponse),
    logout: () =>
      fetch(`${BASE_URL}/auth/logout`, {
        method: 'POST',
        headers: getHeaders(),
      }).then(handleResponse),
    demoLogin: () =>
      fetch(`${BASE_URL}/auth/demo`, {
        method: 'POST',
        headers: getHeaders(),
      }).then(handleResponse),
    demoAdminLogin: () =>
      fetch(`${BASE_URL}/auth/demo-admin`, {
        method: 'POST',
        headers: getHeaders(),
      }).then(handleResponse),
    getMe: () =>
      fetch(`${BASE_URL}/auth/me`, {
        headers: getHeaders(),
      }).then(handleResponse),
    updateProfile: (profileData) =>
      fetch(`${BASE_URL}/auth/profile`, {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify(profileData),
      }).then(handleResponse),
  },

  // Admin
  admin: {
    getUsers: () =>
      fetch(`${BASE_URL}/admin/users`, { headers: getHeaders() }).then(handleResponse),
    addUser: (userData) =>
      fetch(`${BASE_URL}/admin/users`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(userData),
      }).then(handleResponse),
    updateRole: (id, data) =>
      fetch(`${BASE_URL}/admin/users/${id}/role`, {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify(data),
      }).then(handleResponse),
    deleteUser: (id) =>
      fetch(`${BASE_URL}/admin/users/${id}`, {
        method: 'DELETE',
        headers: getHeaders(),
      }).then(handleResponse),
    getStats: () =>
      fetch(`${BASE_URL}/admin/stats`, { headers: getHeaders() }).then(handleResponse),
  },

  // Tasks
  tasks: {
    getTasks: (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return fetch(`${BASE_URL}/tasks?${query}`, { headers: getHeaders() }).then(handleResponse);
    },
    createTask: (taskData) =>
      fetch(`${BASE_URL}/tasks`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(taskData),
      }).then(handleResponse),
    updateTask: (id, updates) =>
      fetch(`${BASE_URL}/tasks/${id}`, {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify(updates),
      }).then(handleResponse),
    deleteTask: (id) =>
      fetch(`${BASE_URL}/tasks/${id}`, {
        method: 'DELETE',
        headers: getHeaders(),
      }).then(handleResponse),
    bulkUpdate: (data) =>
      fetch(`${BASE_URL}/tasks/bulk`, {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify(data),
      }).then(handleResponse),
  },

  // Schedule
  schedule: {
    getSchedule: (dateOrRange) => {
      if (typeof dateOrRange === 'string' && dateOrRange) {
        return fetch(`${BASE_URL}/schedule?date=${dateOrRange}`, { headers: getHeaders() }).then(
          handleResponse
        );
      }
      if (dateOrRange && typeof dateOrRange === 'object') {
        const query = new URLSearchParams(dateOrRange).toString();
        return fetch(`${BASE_URL}/schedule?${query}`, { headers: getHeaders() }).then(
          handleResponse
        );
      }
      return fetch(`${BASE_URL}/schedule`, { headers: getHeaders() }).then(handleResponse);
    },
    createEvent: (eventData) =>
      fetch(`${BASE_URL}/schedule`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(eventData),
      }).then(handleResponse),
    updateEvent: (id, updates) =>
      fetch(`${BASE_URL}/schedule/${id}`, {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify(updates),
      }).then(handleResponse),
    deleteEvent: (id) =>
      fetch(`${BASE_URL}/schedule/${id}`, {
        method: 'DELETE',
        headers: getHeaders(),
      }).then(handleResponse),
  },

  // Projects
  projects: {
    getProjects: () =>
      fetch(`${BASE_URL}/projects`, { headers: getHeaders() }).then(handleResponse),
    createProject: (data) =>
      fetch(`${BASE_URL}/projects`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(data),
      }).then(handleResponse),
    getProjectById: (id) =>
      fetch(`${BASE_URL}/projects/${id}`, { headers: getHeaders() }).then(handleResponse),
    updateProject: (id, updates) =>
      fetch(`${BASE_URL}/projects/${id}`, {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify(updates),
      }).then(handleResponse),
    deleteProject: (id) =>
      fetch(`${BASE_URL}/projects/${id}`, {
        method: 'DELETE',
        headers: getHeaders(),
      }).then(handleResponse),
  },

  // Focus Sessions
  focus: {
    getSessions: (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return fetch(`${BASE_URL}/focus-sessions?${query}`, { headers: getHeaders() }).then(
        handleResponse
      );
    },
    recordSession: (data) =>
      fetch(`${BASE_URL}/focus-sessions`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(data),
      }).then(handleResponse),
    getFocusStats: () =>
      fetch(`${BASE_URL}/focus-sessions/stats`, { headers: getHeaders() }).then(handleResponse),
  },

  // Roadmaps
  roadmaps: {
    getRoadmaps: () =>
      fetch(`${BASE_URL}/roadmaps`, { headers: getHeaders() }).then(handleResponse),
    createRoadmap: (data) =>
      fetch(`${BASE_URL}/roadmaps`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(data),
      }).then(handleResponse),
    updateRoadmap: (id, updates) =>
      fetch(`${BASE_URL}/roadmaps/${id}`, {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify(updates),
      }).then(handleResponse),
    deleteRoadmap: (id) =>
      fetch(`${BASE_URL}/roadmaps/${id}`, {
        method: 'DELETE',
        headers: getHeaders(),
      }).then(handleResponse),
  },

  // Notes
  notes: {
    getNotes: (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return fetch(`${BASE_URL}/notes?${query}`, { headers: getHeaders() }).then(handleResponse);
    },
    createNote: (data) =>
      fetch(`${BASE_URL}/notes`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(data),
      }).then(handleResponse),
    updateNote: (id, updates) =>
      fetch(`${BASE_URL}/notes/${id}`, {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify(updates),
      }).then(handleResponse),
    deleteNote: (id) =>
      fetch(`${BASE_URL}/notes/${id}`, {
        method: 'DELETE',
        headers: getHeaders(),
      }).then(handleResponse),
  },

  // Analytics
  analytics: {
    getOverviewStats: () =>
      fetch(`${BASE_URL}/analytics/overview`, { headers: getHeaders() }).then(handleResponse),
    getWeeklyAnalytics: () =>
      fetch(`${BASE_URL}/analytics/weekly`, { headers: getHeaders() }).then(handleResponse),
  },

  // Notifications
  notifications: {
    getNotifications: () =>
      fetch(`${BASE_URL}/notifications`, { headers: getHeaders() }).then(handleResponse),
    markAsRead: (id) =>
      fetch(`${BASE_URL}/notifications/${id}/read`, {
        method: 'PATCH',
        headers: getHeaders(),
      }).then(handleResponse),
    markAllAsRead: () =>
      fetch(`${BASE_URL}/notifications/read-all`, {
        method: 'PATCH',
        headers: getHeaders(),
      }).then(handleResponse),
    clearNotifications: () =>
      fetch(`${BASE_URL}/notifications`, {
        method: 'DELETE',
        headers: getHeaders(),
      }).then(handleResponse),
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
