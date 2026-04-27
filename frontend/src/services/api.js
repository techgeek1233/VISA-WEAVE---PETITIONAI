import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000/api',
});

// Add a request interceptor to include auth token
API.interceptors.request.use((config) => {
  const auth = JSON.parse(localStorage.getItem('auth-storage'));
  if (auth?.state?.token) {
    config.headers.Authorization = `Bearer ${auth.state.token}`;
  }
  return config;
});

// Auth
export const loginUser = (data) => API.post('/auth/login', data);
export const registerUser = (data) => API.post('/auth/register', data);
export const fetchMe = () => API.get('/auth/me');
export const getMe = fetchMe; // Alias for compatibility
export const updateUser = (data) => API.put('/auth/me', data);
export const updateProfile = updateUser; // Alias for compatibility

// Petitions
export const fetchPetitions = () => API.get('/petitions');
export const fetchPetitionById = (id) => API.get(`/petitions/${id}`);
export const createPetition = (data) => API.post('/petitions', data);
export const updatePetition = (id, data) => API.put(`/petitions/${id}/step`, data);
export const updatePetitionStep = updatePetition; // Alias for compatibility
export const updatePetitionStatus = (id, data) => API.patch(`/petitions/${id}/status`, data);
export const assignAttorney = (id, data) => API.patch(`/petitions/${id}/assign`, data);
export const deletePetition = (id) => API.delete(`/petitions/${id}`);
export const inviteAttorney = (id, data) => API.post(`/petitions/${id}/invite`, data);
export const processPayment = (id) => API.post(`/petitions/${id}/pay`);
export const addComment = (id, data) => API.post(`/petitions/${id}/comments`, data);
export const fetchPetitionStats = () => API.get('/petitions/stats');

// Documents
export const fetchDocuments = (petitionId) => API.get(`/documents/${petitionId}`);
export const uploadDocument = (data) => API.post('/documents/upload', data, {
  headers: { 'Content-Type': 'multipart/form-data' }
});
export const deleteDocument = (id) => API.delete(`/documents/${id}`);

// AI
export const aiChat = (data) => API.post('/ai/chat', data);
export const aiSuggestFields = (data) => API.post('/ai/suggest-fields', data);

// Admin
export const fetchAdminStats = () => API.get('/admin/stats');
export const fetchAllUsers = () => API.get('/admin/users');
export const fetchAttorneys = () => API.get('/admin/attorneys');
export const updateUserRole = (id, data) => API.patch(`/admin/users/${id}/role`, data);
export const deactivateUser = (id) => API.patch(`/admin/users/${id}/deactivate`);
