import api from './api.js';

const scannerService = {
  runScan: async (scanData) => {
    return await api.post('/scanner/scan', scanData);
  },

  getScanHistory: async () => {
    return await api.get('/scanner/history');
  },

  getScanResult: async (scanId) => {
    return await api.get(`/scanner/${scanId}`);
  },

  deleteScanResult: async (scanId) => {
    return await api.delete(`/scanner/${scanId}`);
  },
};

export default scannerService;
