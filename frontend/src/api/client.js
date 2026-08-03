import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const getAuthHeaders = () => {
  const token = localStorage.getItem('carbontrack_token');
  const user = JSON.parse(localStorage.getItem('carbontrack_user') || '{}');
  return {
    'X-User-Id': user.id || 1,
    'Authorization': token ? `Bearer ${token}` : ''
  };
};

export const api = {
  // Auth
  login: async (email, password) => {
    const res = await axios.post(`${API_BASE_URL}/auth/login`, { email, password });
    if (res.data.token) {
      localStorage.setItem('carbontrack_token', res.data.token);
      localStorage.setItem('carbontrack_user', JSON.stringify(res.data.user));
    }
    return res.data;
  },

  register: async (userData) => {
    const res = await axios.post(`${API_BASE_URL}/auth/register`, userData);
    if (res.data.token) {
      localStorage.setItem('carbontrack_token', res.data.token);
      localStorage.setItem('carbontrack_user', JSON.stringify(res.data.user));
    }
    return res.data;
  },

  getMe: async () => {
    const res = await axios.get(`${API_BASE_URL}/auth/me`, { headers: getAuthHeaders() });
    return res.data;
  },

  updateOnboarding: async (onboardingData) => {
    const res = await axios.post(`${API_BASE_URL}/onboarding`, onboardingData, { headers: getAuthHeaders() });
    if (res.data.user) {
      localStorage.setItem('carbontrack_user', JSON.stringify(res.data.user));
    }
    return res.data;
  },

  // Entries
  getEntries: async (category = 'all', month = '') => {
    const res = await axios.get(`${API_BASE_URL}/entries`, {
      params: { category, month },
      headers: getAuthHeaders()
    });
    return res.data;
  },

  createEntry: async (entryData) => {
    const res = await axios.post(`${API_BASE_URL}/entries`, entryData, { headers: getAuthHeaders() });
    return res.data;
  },

  updateEntry: async (id, entryData) => {
    const res = await axios.put(`${API_BASE_URL}/entries/${id}`, entryData, { headers: getAuthHeaders() });
    return res.data;
  },

  deleteEntry: async (id) => {
    const res = await axios.delete(`${API_BASE_URL}/entries/${id}`, { headers: getAuthHeaders() });
    return res.data;
  },

  // OCR Scan Simulation
  scanBill: async (formData) => {
    const res = await axios.post(`${API_BASE_URL}/ocr-scan`, formData, {
      headers: { ...getAuthHeaders(), 'Content-Type': 'multipart/form-data' }
    });
    return res.data;
  },

  // Dashboard Analytics
  getDashboardSummary: async () => {
    const res = await axios.get(`${API_BASE_URL}/dashboard/summary`, { headers: getAuthHeaders() });
    return res.data;
  },

  getDashboardTrends: async () => {
    const res = await axios.get(`${API_BASE_URL}/dashboard/trends`, { headers: getAuthHeaders() });
    return res.data;
  },

  // Benchmarks
  getBenchmarkComparison: async () => {
    const res = await axios.get(`${API_BASE_URL}/benchmarks/compare`, { headers: getAuthHeaders() });
    return res.data;
  },

  // Factors Reference
  getFactors: async () => {
    const res = await axios.get(`${API_BASE_URL}/factors`);
    return res.data;
  },

  // Reset Demo
  resetDemoSeed: async () => {
    const res = await axios.post(`${API_BASE_URL}/seed/reset`, {}, { headers: getAuthHeaders() });
    return res.data;
  }
};
