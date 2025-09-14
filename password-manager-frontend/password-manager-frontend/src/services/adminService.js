import api from './api.js';

const adminService = {
  getAllUsers: async () => {
    return await api.get('/admin/users');
  },

  getUserStats: async () => {
    return await api.get('/admin/users/stats');
  },

  createUser: async (userData) => {
    return await api.post('/admin/users', userData);
  },

  updateUser: async (userId, userData) => {
    return await api.put(`/admin/users/${userId}`, userData);
  },

  deleteUser: async (userId) => {
    return await api.delete(`/admin/users/${userId}`);
  },
};

export default adminService;
