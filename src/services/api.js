import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api/v1';

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  xsrfCookieName: 'csrf-token', // Backend v1 standard CSRF cookie
  xsrfHeaderName: 'X-CSRF-Token',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (
      error.response?.status === 401 && 
      originalRequest && 
      !originalRequest.url.includes('/auth/login') && 
      !originalRequest.url.includes('/auth/register') && 
      !originalRequest.url.includes('/auth/refresh-token')
    ) {
      const refreshToken = localStorage.getItem('refreshToken');
      if (refreshToken) {
        try {
          const res = await axios.post(`${API_URL}/auth/refresh-token`, { refreshToken });
          const payload = res.data.data;
          localStorage.setItem('token', payload.accessToken);
          localStorage.setItem('refreshToken', payload.refreshToken);
          error.config.headers.Authorization = `Bearer ${payload.accessToken}`;
          return api(error.config);
        } catch {
          localStorage.removeItem('token');
          localStorage.removeItem('refreshToken');
          if (typeof window !== 'undefined') window.location.href = '/auth/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
  verifyEmail: (data) => api.post('/auth/verify-email', data),
  sendPhoneOTP: (data) => api.post('/auth/send-phone-otp', data),
  verifyPhone: (data) => api.post('/auth/verify-phone', data),
  forgotPassword: (data) => api.post('/auth/forgot-password', data),
  resetPassword: (data) => api.post('/auth/reset-password', data),
  updateProfile: (data) => api.put('/auth/update-profile', data),
  changePassword: (data) => api.put('/auth/change-password', data),
};

export const propertyAPI = {
  getAll: (params) => api.get('/properties', { params }),
  getOne: (id) => api.get(`/properties/${id}`),
  create: (data) => api.post('/properties', data),
  update: (id, data) => api.put(`/properties/${id}`, data),
  delete: (id) => api.delete(`/properties/${id}`),
  getFeatured: () => api.get('/properties/featured'),
  getNearby: (params) => api.get('/properties/nearby', { params }),
  getMap: (params) => api.get('/properties/map', { params }),
  compare: (ids) => api.get('/properties/compare', { params: { ids } }),
  save: (id) => api.post(`/properties/${id}/save`),
  getSaved: () => api.get('/properties/saved'),
  getMyListings: (params) => api.get('/properties/my-listings', { params }),
  getAnalytics: (id) => api.get(`/properties/${id}/analytics`),
  updateStatus: (id, data) => api.put(`/properties/${id}/status`, data),
  upgrade: (id, data) => api.put(`/properties/${id}/upgrade`, data),
  report: (id, data) => api.post(`/properties/${id}/report`, data),
  getLocalityStats: (params) => api.get('/properties/locality-stats', { params }),
};

export const vendorAPI = {
  getAll: (params) => api.get('/vendors', { params }),
  getOne: (id) => api.get(`/vendors/${id}`),
  create: (data) => api.post('/vendors', data),
  update: (id, data) => api.put(`/vendors/${id}`, data),
  delete: (id) => api.delete(`/vendors/${id}`),
  getCategories: () => api.get('/vendors/categories'),
  getByCategory: (cat) => api.get(`/vendors/category/${cat}`),
  getMyProfile: () => api.get('/vendors/my-profile'),
  getMyListings: () => api.get('/vendors/my-listings'),
  requestQuote: (id, data) => api.post(`/vendors/${id}/quote`, data),
};

export const projectAPI = {
  getAll: (params) => api.get('/projects', { params }),
  getOne: (id) => api.get(`/projects/${id}`),
  getById: (id) => api.get(`/projects/${id}`),
  create: (data) => api.post('/projects', data),
  update: (id, data) => api.put(`/projects/${id}`, data),
  delete: (id) => api.delete(`/projects/${id}`),
  getStats: () => api.get('/projects/stats'),
  getMyProjects: () => api.get('/projects/my-projects'),
  requestSiteVisit: (id, data) => api.post(`/projects/${id}/site-visit`, data),
  getComparable: (id) => api.get(`/projects/${id}/comparable`),
};

export const builderAPI = {
  getAll: (params) => api.get('/builders', { params }),
  getOne: (id) => api.get(`/builders/${id}`),
  getById: (id) => api.get(`/builders/${id}`),
  create: (data) => api.post('/builders', data),
  update: (id, data) => api.put(`/builders/${id}`, data),
  delete: (id) => api.delete(`/builders/${id}`),
  getProjects: (id) => api.get(`/builders/${id}/projects`),
  getMyProfile: () => api.get('/builders/my-profile'),
};

export const agentAPI = {
  getAll: (params) => api.get('/agents', { params }),
  getOne: (id) => api.get(`/agents/${id}`),
  getStats: (id) => api.get(`/agents/${id}/stats`),
};

export const magazineAPI = {
  getAll: (params) => api.get('/content', { params }),
  getOne: (id) => api.get(`/content/${id}`),
  getById: (id) => api.get(`/content/${id}`),
  create: (data) => api.post('/content', data),
  update: (id, data) => api.patch(`/content/${id}`, data),
  delete: (id) => api.delete(`/content/${id}`),
  getFeatured: () => api.get('/content?category=magazine_edition'),
  getTrending: () => api.get('/content?category=magazine_edition&sort=-views'),
  getCategories: () => api.get('/content/categories'),
  share: (id) => api.post(`/content/${id}/share`),
};

export const auctionAPI = {
  getAll: (params) => api.get('/auctions', { params }),
  getOne: (id) => api.get(`/auctions/${id}`),
  getById: (id) => api.get(`/auctions/${id}`),
  create: (data) => api.post('/auctions', data),
  update: (id, data) => api.put(`/auctions/${id}`, data),
  delete: (id) => api.delete(`/auctions/${id}`),
  getUpcoming: () => api.get('/auctions/upcoming'),
  inquire: (id, data) => api.post(`/auctions/${id}/inquire`, data),
};

export const aiAPI = {
  getInvestmentScore: (id) => api.get(`/ai/investment-score/${id}`),
  getGrowthPrediction: (id) => api.get(`/ai/growth-prediction/${id}`),
  getLegalAnalysis: (id) => api.get(`/ai/legal-analysis/${id}`),
  generateStaging: (id, data) => api.post(`/ai/staging/${id}`, data),
  getRecommendations: () => api.get('/ai/recommendations'),
  getProjectReport: (id) => api.get(`/ai/project-report/${id}`),
  getEMI: (params) => api.get('/ai/emi-calculator', { params }),
  getAffordability: (params) => api.get('/ai/affordability', { params }),
};

export const leadAPI = {
  create: (data) => api.post('/leads', data),
  getMyLeads: (params) => api.get('/leads/my-leads', { params }),
  updateStatus: (id, data) => api.put(`/leads/${id}/status`, data),
  export: () => api.get('/leads/export'),
};

export const searchAPI = {
  global: (params) => api.get('/search', { params }),
  properties: (params) => api.get('/search/properties', { params }),
  autocomplete: (params) => api.get('/search/autocomplete', { params }),
};

export const notificationAPI = {
  getAll: (params) => api.get('/notifications', { params }),
  markRead: (id) => api.put(`/notifications/${id}/read`),
  markAllRead: () => api.put('/notifications/read-all'),
  delete: (id) => api.delete(`/notifications/${id}`),
  registerFCM: (token) => api.post('/notifications/fcm-token', { token }),
};

export const paymentAPI = {
  getPlans: () => api.get('/payments/plans'),
  createOrder: (data) => api.post('/payments/create-order', data),
  verify: (data) => api.post('/payments/verify', data),
  getSubscription: () => api.get('/payments/my-subscription'),
  getHistory: () => api.get('/payments/history'),
  requestRefund: (data) => api.post('/payments/refund', data),
};

export const reviewAPI = {
  getAll: (params) => api.get('/reviews', { params }),
  create: (data) => api.post('/reviews', data),
  update: (id, data) => api.put(`/reviews/${id}`, data),
  delete: (id) => api.delete(`/reviews/${id}`),
  markHelpful: (id) => api.post(`/reviews/${id}/helpful`),
};

export const uploadAPI = {
  propertyImages: (formData) => api.post('/uploads/property-images', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  propertyVideos: (formData) => api.post('/uploads/property-videos', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  documents: (formData) => api.post('/uploads/documents', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  profileImage: (formData) => api.post('/uploads/profile-image', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  vendorPortfolio: (formData) => api.post('/uploads/vendor-portfolio', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  projectMedia: (formData) => api.post('/uploads/project-media', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  magazineImages: (formData) => api.post('/uploads/magazine-images', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  floorPlans: (formData) => api.post('/uploads/floor-plans', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  brochures: (formData) => api.post('/uploads/brochures', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
};

export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard-stats'), // fixed route
  getUsers: (params) => Promise.resolve({ data: { data: [{ _id: '1', name: 'Mock User', email: 'mock@example.com', role: 'buyer', status: 'active', isVerified: false, createdAt: new Date().toISOString() }], meta: { page: 1, limit: 10, total: 1, totalPages: 1 } } }),
  updateUser: (id, data) => Promise.resolve({ data: { message: 'User updated (Mock)' } }),
  toggleUserStatus: (id) => Promise.resolve({ data: { message: 'Status toggled (Mock)' } }),
  deleteUser: (id) => Promise.resolve({ data: { message: 'User deleted (Mock)' } }),
  getModerationQueue: () => api.get('/admin/moderation-queue'),
  moderateProperty: (id, data) => api.patch(`/admin/properties/${id}/verify`, { isVerified: data.action === 'approve' }),
  toggleVerified: (id) => api.put(`/admin/users/${id}/verify-badge`),
  bulkApprove: (data) => api.post('/admin/bulk-approve', Array.isArray(data) ? { propertyIds: data } : data),
  getRevenue: (params) => api.get('/admin/revenue', { params }),
  getSubscriptions: (params) => Promise.resolve({ data: { data: [], meta: { total: 0 } } }),
  getAnalytics: () => Promise.resolve({ data: { data: { pageViews: 0, activeUsers: 0 } } }),
  getPlatformAnalytics: () => Promise.resolve({ data: { data: { pageViews: 0, activeUsers: 0 } } }),
  manageBanners: (data) => Promise.resolve({ data: { message: 'Banners updated (Mock)' } }),
  manageSEO: (data) => Promise.resolve({ data: { message: 'SEO updated (Mock)' } }),
  getAuditLogs: (params) => api.get('/admin/audit-logs', { params }),
  exportData: (params) => api.get('/admin/export', { params }),

  // Admin-scoped entity CRUD.
  listEntities: (type, params) => Promise.resolve({ data: { data: [], meta: { total: 0, page: 1 } } }),
  getEntity: (type, id) => api.get(`/admin/entities/${type}/${id}`),
  updateEntity: (type, id, data) => api.put(`/admin/entities/${type}/${id}`, data),
  deleteEntity: (type, id) => Promise.resolve({ data: { message: 'Entity deleted (Mock)' } }),
};

export const userAPI = {
  getProfile: () => api.get('/users/profile'),
  updatePreferences: (data) => api.put('/users/preferences', data),
  getAddresses: () => api.get('/users/addresses'),
  addAddress: (data) => api.post('/users/addresses', data),
  deleteAddress: (id) => api.delete(`/users/addresses/${id}`),
  getSearchHistory: () => api.get('/users/search-history'),
  clearSearchHistory: () => api.delete('/users/search-history'),
};

export const subscriptionAPI = {
  getMy: () => api.get('/subscriptions/my'),
  getHistory: () => api.get('/subscriptions/history'),
  cancel: (id) => api.put(`/subscriptions/${id}/cancel`),
};

export const analyticsAPI = {
  getDashboard: () => api.get('/analytics/dashboard'),
};

export const savedSearchAPI = {
  getAll: () => api.get('/saved-searches'),
  create: (data) => api.post('/saved-searches', data),
  update: (id, data) => api.put(`/saved-searches/${id}`, data),
  delete: (id) => api.delete(`/saved-searches/${id}`),
};

export const comparisonAPI = {
  compare: (params) => api.get('/comparisons', { params }),
};

export default api;
