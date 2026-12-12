import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL ? `${import.meta.env.VITE_API_URL}/api` : '/api',
  withCredentials: true,
});

// Attach token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 globally
API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/';
    }
    return Promise.reject(err);
  }
);

// ==== AUTH ====
export const registerAPI = (data) => API.post('/auth/register', data);
export const loginAPI = (data) => API.post('/auth/login', data);
export const getMeAPI = () => API.get('/auth/me');
export const updateProfileAPI = (data) => API.patch('/auth/update', data);

// ==== PROJECTS ====
export const getProjectsAPI = () => API.get('/projects');
export const createProjectAPI = (data) => API.post('/projects', data);
export const getProjectAPI = (id) => API.get(`/projects/${id}`);
export const updateProjectAPI = (id, data) => API.patch(`/projects/${id}`, data);
export const deleteProjectAPI = (id) => API.delete(`/projects/${id}`);
export const inviteMemberAPI = (id, email) => API.post(`/projects/${id}/invite`, { email });
export const removeMemberAPI = (id, userId) => API.delete(`/projects/${id}/member/${userId}`);

// ==== TASKS ====
export const getTasksAPI = (projectId) => API.get(`/projects/${projectId}/tasks`);
export const createTaskAPI = (data) => API.post('/tasks', data);
export const getTaskAPI = (id) => API.get(`/tasks/${id}`);
export const updateTaskAPI = (id, data) => API.patch(`/tasks/${id}`, data);
export const deleteTaskAPI = (id) => API.delete(`/tasks/${id}`);

// ==== COMMENTS ====
export const getCommentsAPI = (taskId) => API.get(`/tasks/${taskId}/comments`);
export const addCommentAPI = (taskId, content) => API.post(`/tasks/${taskId}/comments`, { content });
export const editCommentAPI = (id, content) => API.patch(`/comments/${id}`, { content });
export const deleteCommentAPI = (id) => API.delete(`/comments/${id}`);

// ==== NOTIFICATIONS ====
export const getNotificationsAPI = () => API.get('/notifications');
export const markReadAPI = (id) => API.patch(`/notifications/${id}/read`);
export const markAllReadAPI = () => API.patch('/notifications/mark-all-read');
export const clearNotificationsAPI = () => API.delete('/notifications/clear');
