import api from './api.js';

const passwordService = {
  getAllCredentials: async () => {
    return await api.get('/passwords');
  },

  getCredential: async (id) => {
    return await api.get(`/passwords/${id}`);
  },

  createCredential: async (credentialData) => {
    return await api.post('/passwords', credentialData);
  },

  updateCredential: async (id, credentialData) => {
    return await api.put(`/passwords/${id}`, credentialData);
  },

  deleteCredential: async (id) => {
    return await api.delete(`/passwords/${id}`);
  },

  generatePassword: async (options) => {
    return await api.post('/passwords/generate', options);
  },
};

export default passwordService;
