// API Configuration and Base Setup
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance with default configuration
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// API Methods
export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),
  logout: () => api.post('/auth/logout'),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.put('/auth/change-password', data),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token, password) => api.post(`/auth/reset-password/${token}`, { password }),
};

export const projectAPI = {
  getAll: (params) => api.get('/projects', { params }),
  getById: (id) => api.get(`/projects/${id}`),
  create: (projectData) => api.post('/projects', projectData),
  update: (id, projectData) => api.put(`/projects/${id}`, projectData),
  delete: (id) => api.delete(`/projects/${id}`),
  getByClient: (clientId) => api.get(`/projects/client/${clientId}`),
  search: (searchTerm) => api.get(`/projects/search?q=${searchTerm}`),
};

export const applicationAPI = {
  getAll: () => api.get('/applications'),
  getById: (id) => api.get(`/applications/${id}`),
  create: (applicationData) => api.post('/applications', applicationData),
  update: (id, status) => api.put(`/applications/${id}`, { status }),
  delete: (id) => api.delete(`/applications/${id}`),
  getByProject: (projectId) => api.get(`/applications/project/${projectId}`),
  getByFreelancer: (freelancerId) => api.get(`/applications/freelancer/${freelancerId}`),
};

export const freelancerAPI = {
  getProfile: (userId) => api.get(`/freelancer/profile/${userId}`),
  updateProfile: (profileData) => api.put('/freelancer/profile', profileData),
  search: (params) => api.get('/freelancer/search', { params }),
  getReviews: (freelancerId) => api.get(`/freelancer/${freelancerId}/reviews`),
  addReview: (freelancerId, reviewData) => api.post(`/freelancer/${freelancerId}/reviews`, reviewData),
};

export const chatAPI = {
  getChats: () => api.get('/chat'),
  getChat: (chatId) => api.get(`/chat/${chatId}`),
  createChat: (participants, projectId) => api.post('/chat', { participants, project: projectId }),
  sendMessage: (chatId, messageData) => api.post(`/chat/${chatId}/message`, messageData),
  markAsRead: (chatId) => api.put(`/chat/${chatId}/read`),
};

export const userAPI = {
  getAll: () => api.get('/users'),
  getById: (id) => api.get(`/users/${id}`),
  update: (id, userData) => api.put(`/users/${id}`, userData),
  delete: (id) => api.delete(`/users/${id}`),
  uploadAvatar: (file) => {
    const formData = new FormData();
    formData.append('profileImage', file);
    return api.post('/users/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
};

export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  getUsers: (params) => api.get('/admin/users', { params }),
  getProjects: (params) => api.get('/admin/projects', { params }),
  getStats: () => api.get('/admin/stats'),
  getReports: () => api.get('/admin/reports'),
  updateUser: (userId, data) => api.put(`/admin/users/${userId}`, data),
  updateProject: (projectId, data) => api.put(`/admin/projects/${projectId}`, data),
  updateUserStatus: (userId, status) => api.put(`/admin/users/${userId}/status`, { status }),
  deleteUser: (userId) => api.delete(`/admin/users/${userId}`),
};

export default api;
