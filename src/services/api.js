import axios from 'axios';
import Router from 'next/router';
import { normalizeToS3Url } from '@/utils/media';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api/v1';

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  xsrfCookieName: 'csrf-token', // Backend v1 standard CSRF cookie
  xsrfHeaderName: 'X-CSRF-Token',
  headers: { 'Content-Type': 'application/json' },
});

// Deeply rewrite any CloudFront or placeholder URLs in backend responses to direct AWS S3 URLs
const sanitizeCloudFrontDeep = (obj) => {
  if (!obj) return obj;
  if (typeof obj === 'string') {
    if (obj.includes('cloudfront.net') || obj.includes('your-production-cloudfront-id')) {
      return normalizeToS3Url(obj);
    }
    return obj;
  }
  if (Array.isArray(obj)) {
    return obj.map(sanitizeCloudFrontDeep);
  }
  if (typeof obj === 'object') {
    const res = {};
    for (const k of Object.keys(obj)) {
      res[k] = sanitizeCloudFrontDeep(obj[k]);
    }
    return res;
  }
  return obj;
};

api.interceptors.request.use((config) => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => {
    if (response?.data) {
      response.data = sanitizeCloudFrontDeep(response.data);
    }
    return response;
  },
  async (error) => {
    if (error.response?.status === 429) {
      if (typeof window !== 'undefined') {
        const toast = require('react-hot-toast').default;
        toast.error(error.response.data?.message || 'Too many requests. Please try again later.');
      }
    }

    const originalRequest = error.config;
    if (
      error.response?.status === 401 && 
      originalRequest && 
      !originalRequest._retry &&
      !originalRequest.url.includes('/auth/login') && 
      !originalRequest.url.includes('/auth/register') && 
      !originalRequest.url.includes('/auth/refresh')
    ) {
      originalRequest._retry = true;
      const refreshToken = localStorage.getItem('refreshToken');
      if (refreshToken) {
        try {
          const res = await axios.post(`${API_URL}/auth/refresh`, { refreshToken });
          const payload = res.data.data;
          localStorage.setItem('token', payload.accessToken);
          localStorage.setItem('refreshToken', payload.refreshToken);
          error.config.headers.Authorization = `Bearer ${payload.accessToken}`;
          return api(error.config);
        } catch (refreshError) {
          localStorage.removeItem('token');
          localStorage.removeItem('refreshToken');
          if (typeof window !== 'undefined') Router.push('/auth/login');
          return Promise.reject(refreshError);
        }
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  googleAuth: (data) => api.post('/auth/google', data),
  logout: (data) => api.post('/auth/logout', data || { refreshToken: typeof window !== 'undefined' ? localStorage.getItem('refreshToken') : undefined }),
  getMe: () => api.get('/users/profile'),
  getPublicRoles: () => api.get('/roles'),
  verifyEmail: (data) => api.post('/auth/verify-email', data),
  sendPhoneOTP: (data) => api.post('/auth/send-phone-otp', data),
  verifyPhone: (data) => api.post('/auth/verify-phone', data),
  forgotPassword: (data) => api.post('/auth/forgot-password', data),
  resetPassword: (data) => api.post('/auth/reset-password', data),
  requestOtp: (data) => api.post('/auth/otp/request', data),
  verifyOtp: (data) => api.post('/auth/otp/verify', data),
  updateProfile: (data) => api.put('/auth/update-profile', data),
  changePassword: (data) => api.put('/auth/change-password', data),
  biometricLogin: (data) => api.post('/auth/biometric/login', data),
  enableBiometric: (data) => api.post('/auth/biometric/enable', data),
  disableBiometric: () => api.post('/auth/biometric/disable'),
  getSessions: () => api.get('/auth/sessions'),
  deleteSession: (id) => api.delete(`/auth/sessions/${id}`),
  logoutAll: () => api.post('/auth/logout-all'),
  verifyEmailCode: (data) => api.post('/auth/email/verify', data),
  changePasswordV2: (data) => api.post('/auth/password/change', data),
  forgotPasswordV2: (data) => api.post('/auth/password/forgot', data),
  resetPasswordV2: (data) => api.post('/auth/password/reset', data),
};

export const propertyAPI = {
  searchPolygon: (data) => api.post('/properties/search-polygon', data),
  getTopBanks: () => api.get('/properties/top-banks'),
  updateDraftPut: (id, data) => api.put(`/properties/${id}`, data),
  getAll: (params) => api.get('/properties', { params }),
  getFeatured: (params) => api.get('/properties/featured', { params }),
  getNearby: (params) => api.get('/properties/nearby', { params }),
  getMap: (params) => api.get('/properties/map', { params }),
  compare: (ids) => api.get('/properties/compare', { params: { ids } }),
  getLocalityStats: (params) => api.get('/properties/locality-stats', { params }),
  getMyListings: (params) => api.get('/properties/my-listings', { params }),
  getSaved: (params) => api.get('/properties/saved', { params }),
  getById: (id) => api.get(`/properties/${id}`),
  getOne: (id) => api.get(`/properties/${id}`),
  create: (data) => api.post('/properties', data),
  updateFull: (id, data) => api.put(`/properties/${id}`, data),
  update: (id, data) => api.patch(`/properties/${id}`, data),
  delete: (id) => api.delete(`/properties/${id}`),
  deleteListing: (id) => api.delete(`/properties/${id}`),
  getAnalytics: (id) => api.get(`/properties/${id}/analytics`),
  saveDraft: (data) => api.post('/properties/draft', data),
  updateDraft: (id, data) => api.put(`/properties/draft/${id}`, data),
  publishDraft: (id, data) => api.post(`/properties/${id}/publish`, data),
  updateStatus: (id, status) => api.put(`/properties/${id}/status`, typeof status === 'object' ? status : { status }),
  renewListing: (id) => api.post(`/properties/${id}/renew`),
  relistProperty: (id) => api.post(`/properties/${id}/relist`),
  getCompletion: (id) => api.get(`/properties/${id}/completion`),
  upgrade: (id, data) => api.put(`/properties/${id}/upgrade`, typeof data === 'object' ? data : { listingTier: data }),
  report: (id, data) => api.post(`/properties/${id}/report`, data),
  getSimilar: (id, params) => api.get(`/properties/${id}/similar`, { params }),
  getBrochure: (id) => api.get(`/properties/${id}/brochure`, { responseType: 'blob' }),
  searchPolygon: (data) => api.post('/properties/search-polygon', data),
  save: (id) => api.post(`/users/save-property/${id}`),
  getExploreBundle: (params) => api.get('/properties/explore-bundle', { params }),
  getSold: (params) => api.get('/properties/sold', { params }),
  getRented: (params) => api.get('/properties/rented', { params }),
  getInAuction: (params) => api.get('/properties/in-auction', { params }),
  getTopBanks: () => api.get('/auctions/top-banks'),
  getHotspots: () => api.get('/properties/hotspots'),
  // Property-scoped Q&A shortcuts
  getQuestions: (id, params) => api.get(`/properties/${id}/questions`, { params }),
  postQuestion: (id, data) => api.post(`/properties/${id}/questions`, data),
  getQAStats: (id) => api.get(`/properties/${id}/qa-stats`),
};

export const vendorAuthAPI = {
  register: (data) => api.post('/vendors/register', data),
  login: (data) => api.post('/vendors/login', data),
  logout: () => api.post('/vendors/logout'),
};

export const vendorAPI = {
  getByCategoryParam: (category) => api.get(`/vendors/category/${category}`),
  updateDraftPut: (id, data) => api.put(`/vendors/${id}`, data),
  updatePut: (id, data) => api.put(`/vendors/${id}`, data),
  getAll: (params) => api.get('/vendors', { params }),
  getOne: (id) => api.get(`/vendors/${id}`),
  getById: (id) => api.get(`/vendors/${id}`),
  create: (data) => api.post('/vendors', data),
  update: (id, data) => api.patch(`/vendors/${id}`, data),
  saveDraft: (data) => api.post('/vendors/draft', data),
  updateDraft: (id, data) => api.patch(`/vendors/draft/${id}`, data),
  publishDraft: (id, data) => api.post(`/vendors/${id}/publish`, data),
  delete: (id) => api.delete(`/vendors/${id}`),
  verify: (id, data) => api.patch(`/vendors/${id}/verify`, data),
  getCategories: () => api.get('/vendors/categories'),
  getByCategory: (cat) => api.get(`/vendors/category/${cat}`),
  getMyProfile: () => api.get('/vendors/my-profile'),
  getMyListings: () => api.get('/vendors/my-listings'),
  getCompletion: (id) => api.get(`/vendors/${id}/completion`),
  uploadKyc: (data) => api.post('/vendors/kyc', data),
  requestQuote: (id, data) => api.post(`/vendors/${id}/quote`, data),
  getSlots: (id, params) => api.get(`/vendors/${id}/slots`, { params }),
  addSlots: (id, data) => api.post(`/vendors/${id}/slots`, data),
  bookSlot: (id, data) => api.post(`/vendors/${id}/book-slot`, data),
  updateSlotStatus: (id, slotId, data) => api.patch(`/vendors/${id}/slots/${slotId}`, data),
  deleteSlot: (id, slotId) => api.delete(`/vendors/${id}/slots/${slotId}`),
  // Vendor-scoped Q&A shortcuts
  getQuestions: (id, params) => api.get(`/vendors/${id}/questions`, { params }),
  postQuestion: (id, data) => api.post(`/vendors/${id}/questions`, data),
  getQAStats: (id) => api.get(`/vendors/${id}/qa-stats`),
};

// Vendor inquiry helper (fetch inquiries for the logged‑in vendor)
export const vendorInquiryAPI = { getAll: (params) => api.get('/vendors/inquiries', { params }) };

// Duplicate vendorAuthAPI block removed – retained later definition

// Vendor listing management helpers
export const vendorListingAPI = {
  createListing: (data) => api.post('/vendors/listings', data),
  updateListing: (id, data) => api.put(`/vendors/listings/${id}`, data),
  patchListing: (id, data) => api.patch(`/vendors/listings/${id}`, data),
  deleteListing: (id) => api.delete(`/vendors/listings/${id}`),
  getMyListings: (params) => api.get('/vendors/my-listings', { params }),
  getAllListings: (params) => api.get('/vendors/listings', { params }),
  getOne: (id) => api.get(`/vendors/listings/${id}`)
};

// Vendor KYC verification upload
export const vendorVerificationAPI = {
  uploadKYC: (formData) => api.post('/vendors/kyc', formData)
};

// Backup management helpers (Admin only)
export const backupAPI = {
  getAll: () => api.get('/backups'),
  run: () => api.post('/backups/run'),
  getById: (id) => api.get(`/backups/${id}`),
  downloadUrl: (id) => `${api.defaults.baseURL}/backups/${id}/download-file`,
  getDownloadUrl: (id) => api.get(`/backups/${id}/download`),
  downloadFile: (url) => api.get(url, { responseType: 'blob', baseURL: '' }),
  restore: (id) => api.post(`/backups/${id}/restore`),
  delete: (id) => api.delete(`/backups/${id}`)
};

// Vendor authentication helpers (moved up)

export const projectAPI = {
  updateProject: (id, data) => api.put(`/projects/${id}`, data),
  deleteFloorPlan: (id, floorPlanId) => api.delete(`/projects/${id}/floor-plans/${floorPlanId}`),
  getAll: (params) => api.get('/projects', { params }),
  getOne: (id) => api.get(`/projects/${id}`),
  getById: (id) => api.get(`/projects/${id}`),
  getBySlug: (slug) => api.get(`/projects/slug/${slug}`),
  getProperties: (id) => api.get(`/projects/${id}/properties`),
  getComparable: (id) => api.get(`/projects/${id}/comparable`),
  compare: (data) => api.post('/projects/compare', data),
  searchPolygon: (data) => api.post('/projects/search-polygon', data),
  scheduleVisit: (id, data) => api.post(`/projects/${id}/visit`, data),
  requestSiteVisit: (id, data) => api.post(`/projects/${id}/site-visit`, data),
  getStats: () => api.get('/projects/stats'),
  getMyProjects: () => api.get('/projects/my-projects'),
  getVisits: (id, params) => api.get(`/projects/${id}/visits`, { params }),
  updateVisit: (id, visitId, data) => api.patch(`/projects/${id}/visits/${visitId}`, data),
  getAnalytics: (id) => api.get(`/projects/${id}/analytics`),
  create: (data) => api.post('/projects', data),
  update: (id, data) => api.patch(`/projects/${id}`, data),
  delete: (id) => api.delete(`/projects/${id}`),
  addDocument: (id, data) => api.post(`/projects/${id}/documents`, data),
  removeDocument: (id, docId) => api.delete(`/projects/${id}/documents/${docId}`),
  addMilestone: (id, data) => api.post(`/projects/${id}/milestones`, data),
  updateMilestone: (id, milestoneId, data) => api.patch(`/projects/${id}/milestones/${milestoneId}`, data),
  removeMilestone: (id, milestoneId) => api.delete(`/projects/${id}/milestones/${milestoneId}`),
  addFloorPlan: (id, data) => api.post(`/projects/${id}/floor-plans`, data),
  removeFloorPlan: (id, planId) => api.delete(`/projects/${id}/floor-plans/${planId}`),
  addBankPartner: (id, data) => api.post(`/projects/${id}/bank-partners`, data),
  removeBankPartner: (id, partnerId) => api.delete(`/projects/${id}/bank-partners/${partnerId}`),
  getBrochure: (id) => api.get(`/projects/${id}/brochure`, { responseType: 'blob' }),
  getBrochureBySlug: (slug) => api.get(`/projects/slug/${slug}/brochure`, { responseType: 'blob' }),
  getSiteVisits: (id) => api.get(`/projects/${id}/site-visits`),
  updateSiteVisit: (id, visitId, data) => api.patch(`/projects/${id}/site-visits/${visitId}`, data),
};

export const builderAPI = {
  getAll: (params) => api.get('/builders', { params }),
  getOne: (id) => api.get(`/builders/${id}`),
  getById: (id) => api.get(`/builders/${id}`),
  create: (data) => api.post('/builders', data),
  update: (id, data) => api.put(`/builders/${id}`, data),
  verify: (id, data) => api.patch(`/builders/${id}/verify`, data),
  delete: (id) => api.delete(`/builders/${id}`),
  getProjects: (id) => api.get(`/builders/${id}/projects`),
  getMyProfile: () => api.get('/builders/my-profile'),
  getCompletion: (id) => api.get(`/builders/${id}/completion`),
  addAward: (id, data) => api.post(`/builders/${id}/awards`, data),
  verifyAward: (id, awardId, data) => api.patch(`/builders/${id}/awards/${awardId}/verify`, data),
  removeAward: (id, awardId) => api.delete(`/builders/${id}/awards/${awardId}`),
  addAccreditation: (id, data) => api.post(`/builders/${id}/accreditations`, data),
  verifyAccreditation: (id, accreditationId, data) => api.patch(`/builders/${id}/accreditations/${accreditationId}/verify`, data),
  removeAccreditation: (id, accreditationId) => api.delete(`/builders/${id}/accreditations/${accreditationId}`),
  inquire: (id, data) => api.post(`/builders/${id}/inquire`, data),
  getQAStats: (id) => api.get(`/builders/${id}/qa-stats`),
  getQuestions: (id) => api.get(`/builders/${id}/questions`),
  postQuestion: (id, data) => api.post(`/builders/${id}/questions`, data),
  // Portfolio management
  addPortfolioItem: (id, data) => api.post(`/builders/${id}/portfolio`, data),
  updatePortfolioItem: (id, portfolioId, data) => api.put(`/builders/${id}/portfolio/${portfolioId}`, data),
  deletePortfolioItem: (id, portfolioId) => api.delete(`/builders/${id}/portfolio/${portfolioId}`),
};

export const agentAPI = {
  getAll: (params) => api.get('/agents', { params }),
  getOne: (id) => api.get(`/agents/${id}`),
  create: (data) => api.post('/agents', data),
  update: (id, data) => api.patch(`/agents/${id}`, data),
  delete: (id) => api.delete(`/agents/${id}`),
  verify: (id, data) => api.patch(`/agents/${id}/verify`, data),
  getStats: (id) => api.get(`/agents/${id}/stats`),
  getProperties: (id) => api.get(`/agents/${id}/properties`),
  getCompletion: (id) => api.get(`/agents/${id}/completion`),
  inquire: (id, data) => api.post(`/agents/${id}/inquire`, data),
  getTeam: (id) => api.get(`/agents/${id}/team`),
  addTeamMember: (id, data) => api.post(`/agents/${id}/team`, data),
  updateTeamMember: (id, memberId, data) => api.patch(`/agents/${id}/team/${memberId}`, data),
  removeTeamMember: (id, memberId) => api.delete(`/agents/${id}/team/${memberId}`),
  getQAStats: (id) => api.get(`/agents/${id}/qa-stats`),
  getQuestions: (id) => api.get(`/agents/${id}/questions`),
  postQuestion: (id, data) => api.post(`/agents/${id}/questions`, data),
  // Portfolio management
  addPortfolioItem: (id, data) => api.post(`/agents/${id}/portfolio`, data),
  updatePortfolioItem: (id, portfolioId, data) => api.put(`/agents/${id}/portfolio/${portfolioId}`, data),
  deletePortfolioItem: (id, portfolioId) => api.delete(`/agents/${id}/portfolio/${portfolioId}`),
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
  createCategory: (data) => api.post('/content/categories', data),
  updateCategory: (id, data) => api.put(`/content/categories/${id}`, data),
  deleteCategory: (id) => api.delete(`/content/categories/${id}`),
  getPopularLocations: () => api.get('/content/locations/popular'),
  getCities: () => api.get('/content/locations/cities'),
  suggestLocations: (params) => api.get('/content/locations/suggest', { params }),
  publish: (id) => api.post(`/content/${id}/publish`),
  putUpdate: (id, data) => api.put(`/content/${id}`, data),
  downloadPdf: (slug) => api.get(`/content/${slug}/pdf`, { responseType: 'blob' }),
  importPdf: (formData) => api.post('/content/import-pdf', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  toggleLike: (id) => api.post(`/content/${id}/like`),
};





// ------------------------------------------------------------------
// Article API – CRUD operations for article/content entities
export const articleAPI = {
  // List articles with optional pagination, filters, etc.
  list: (params) => api.get('/content', { params }),
  // Get a single article by its ID
  get: (id) => api.get(`/content/${id}`),
  // Create a new article
  create: (data) => api.post('/content', data),
  // Update an existing article
  update: (id, data) => api.put(`/content/${id}`, data),
  // Delete an article
  delete: (id) => api.delete(`/content/${id}`),
  // Convenience helpers for featured and trending articles
  getFeatured: () => api.get('/content?featured=true'),
  getTrending: () => api.get('/content?sort=-views'),
};

// Helper to fetch the next page of generic content listings (magazine, articles, etc.)
/**
 * Fetch the next page of a paginated content endpoint.
 * @param {Function} fetchFn The API function that accepts a params object (e.g., magazineAPI.getAll or articleAPI.list).
 * @param {number} currentPage The current page number (1‑based).
 * @param {number} pageSize Number of items per page.
 * @param {object} extraParams Additional query parameters to merge.
 * @returns {Promise} Axios promise for the next page request.
 */
export const nextContent = (fetchFn, currentPage = 1, pageSize = 10, extraParams = {}) => {
  const params = { page: currentPage + 1, limit: pageSize, ...extraParams };
  return fetchFn(params);
};

export const auctionAPI = {
  getAll: (params) => api.get('/auctions', { params }),
  getOne: (id) => api.get(`/auctions/${id}`),
  getById: (id) => api.get(`/auctions/${id}`),
  create: (data) => api.post('/auctions', data),
  update: (id, data) => api.put(`/auctions/${id}`, data),
  delete: (id) => api.delete(`/auctions/${id}`),
  getUpcoming: () => api.get('/auctions/upcoming'),
  getWon: () => api.get('/auctions/won'),
  inquire: (id, data) => api.post(`/auctions/${id}/inquire`, data),
  register: (id, data) => api.post(`/auctions/${id}/register`, data),
  placeBid: (id, data) => api.post(`/auctions/${id}/bid`, data),
  complete: (id) => api.patch(`/auctions/${id}/complete`),
  lockEmd: (id, data) => api.post(`/auctions/${id}/emd/lock`, data),
  getMyRegistration: (id) => api.get(`/auctions/${id}/my-registration`),
  getMyAuctions: () => api.get('/auctions/my-auctions'),
  getRegistrations: (id) => api.get(`/auctions/${id}/registrations`),
  settleEscrow: (id, regId, data) => api.post(`/auctions/${id}/registrations/${regId}/settle`, data),
  downloadBrochure: (id) => api.get(`/auctions/${id}/brochure`, { responseType: 'blob' }),
  addDocument: (id, data) => api.post(`/auctions/${id}/documents`, data),
  deleteDocument: (id, docId) => api.delete(`/auctions/${id}/documents/${docId}`),
  getTopBanks: () => api.get('/auctions/top-banks'),
};

export const aiAPI = {
  getInvestmentScore: (propertyId) => api.get(`/ai/investment-score/${propertyId}`),
  getGrowthPrediction: (propertyId) => api.get(`/ai/growth-prediction/${propertyId}`),
  getLegalAnalysis: (propertyId) => api.get(`/ai/legal-analysis/${propertyId}`),
  getVastuAnalysis: (propertyId) => api.get(`/ai/vastu-analysis/${propertyId}`),
  getRentalForecast: (propertyId) => api.get(`/ai/rental-forecast/${propertyId}`),
  getNeighborhoodScoreByProperty: (propertyId) => api.get(`/ai/neighborhood-score/${propertyId}`),
  getNeighborhoodScore: (params) => api.get(`/ai/neighborhood-score`, { params }),
  getNegotiationInsights: (data) => api.post(`/ai/negotiation-insights`, data),
  getValuation: (data) => api.post(`/ai/valuation`, data),
  getMarketTrends: (params) => api.get(`/ai/market-trends`, { params }),
  generateDescription: (data) => api.post(`/ai/generate-description`, data),
  chat: (data) => api.post(`/ai/chat`, data),
  getRecommendations: (data) => api.post(`/ai/recommendations`, data),
  generateStaging: (propertyId, data, config) => propertyId 
    ? api.post(`/ai/staging/${propertyId}`, data, config)
    : api.post(`/ai/staging`, data, config),
  getProjectReport: (id) => api.get(`/ai/project-report/${id}`),
  getEmiCalculator: (params) => api.get(`/ai/emi-calculator`, { params }),
  getAffordability: (params) => api.get(`/ai/affordability`, { params }),
};

export const leadAPI = {
  getAll: (params) => api.get('/leads', { params }),
  create: (data) => api.post('/leads', data),
  getMyLeads: (params) => api.get('/leads/my-leads', { params }),
  updateStatus: (id, data) => api.patch(`/leads/${id}/status`, data),
  export: (params) => api.get('/leads/export', { params }),
  getMarketplace: (params) => api.get('/leads/marketplace', { params }),
  purchaseFromMarketplace: (id, data) => api.post(`/leads/marketplace/${id}/purchase`, data),
  getLead: (id) => api.get(`/leads/${id}`),
  deleteLead: (id) => api.delete(`/leads/${id}`),
};

// ------------------------------------------------------------------
// Search API – unified helpers with pagination defaults and abort support
// Helper to merge default pagination parameters with caller‑provided ones.
const withDefaults = (fn) => (params = {}, signal) => {
  const defaults = { page: 1, limit: 20 };
  const merged = { ...defaults, ...params };
  return fn(merged, signal);
};

/**
 * Global search across all indexed entities.
 * @param {Object} params - Query params (e.g., { q: "studio", page, limit, sort }).
 * @param {AbortSignal} [signal] - Optional abort signal to cancel the request.
 * @returns {Promise} Axios promise resolving to the search results.
 */
export const searchAPI = {
  globalSearch: withDefaults((p, s) => api.get('/search', { params: p, signal: s })),
  /**
   * Property‑specific search.
   * @param {Object} params - Query params (e.g., { q, location, priceMin, priceMax, page, limit }).
   * @param {AbortSignal} [signal] - Optional abort signal.
   */
  properties: withDefaults((p, s) => api.get('/search/properties', { params: p, signal: s })),
  /**
   * Autocomplete suggestions for the search box.
   * @param {Object} params - Typically { q }.
   * @param {AbortSignal} [signal] - Optional abort signal.
   */
  autocomplete: (params = {}, signal) => api.get('/search/autocomplete', { params, signal }),
  getFrequent: () => api.get('/search/frequent'),
  getNearbyPlaces: (params = {}) => api.get('/search/nearby-places', { params }),
};

export const notificationAPI = {
  getUnreadCount: () => api.get('/notifications/unread-count'),
  getPreferences: () => api.get('/notifications/preferences'),
  updatePreferences: (data) => api.put('/notifications/preferences', data),
  patchPreferences: (data) => api.patch('/notifications/preferences', data),
  registerPushToken: (data) => api.post('/notifications/push-token', data),
  registerFcmToken: (data) => api.post('/notifications/fcm-token', data),
  removePushToken: (data) => api.delete('/notifications/push-token', { data }),
  getAll: (params) => api.get('/notifications', { params }),
  markAllReadPatch: () => api.patch('/notifications/read-all'),
  markAllRead: () => api.put('/notifications/read-all'),
  markReadPatch: (id) => api.patch(`/notifications/${id}/read`),
  markRead: (id) => api.put(`/notifications/${id}/read`),
  clearAll: () => api.delete('/notifications/clear-all'),
  delete: (id) => api.delete(`/notifications/${id}`),
  getAll: (params) => api.get('/notifications', { params }),
  getUnreadCount: () => api.get('/notifications/unread-count'),
  markRead: (id) => api.put(`/notifications/${id}/read`),
  markAsRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.patch('/notifications/read-all'),
  markAllAsRead: () => api.patch('/notifications/read-all'),
  delete: (id) => api.delete(`/notifications/${id}`),
  clearAll: () => api.delete('/notifications/clear-all'),
  registerFCM: (token) => api.post('/notifications/push-token', { token, platform: 'web' }),
  registerFCMToken: (token) => api.post('/notifications/push-token', { token, platform: 'web' }),
  registerPushToken: (token) => api.post('/notifications/fcm-token', { token, platform: 'web' }),
  getPreferences: () => api.get('/notifications/preferences'),
  updatePreferences: (data) => api.put('/notifications/preferences', data),
};

export const paymentAPI = {
  webhook: (data) => api.post('/payments/webhook', data),
  getActiveCoupons: () => api.get('/payments/coupons/active'),
  getPlans: () => api.get('/payments/plans'),
  createOrder: (data) => api.post('/payments/create-order', data),
  verify: (data) => api.post('/payments/verify', data),
  verifyStripe: (data) => api.post('/payments/verify-stripe', data),
  applyCoupon: (data) => api.post('/payments/apply-coupon', data),
  getInvoice: (transactionId) => api.get(`/payments/invoice/${transactionId}`),
  upgradeListing: (data) => api.post('/payments/upgrade-listing', data),
  upgradeListingOrder: (data) => api.post('/payments/upgrade-listing/order', data),
  upgradeListingVerify: (data) => api.post('/payments/upgrade-listing/verify', data),
  getSubscription: () => api.get('/payments/subscription'),
  getMySubscription: () => api.get('/payments/subscription/my'),
  getSubscriptionHistory: () => api.get('/payments/subscription/history'),
  renewSubscription: (data) => api.post('/payments/subscription/renew', data),
  renewSubscriptionById: (id, data) => api.post(`/payments/subscription/${id}/renew`, data),
  cancelSubscription: (id) => api.put(`/payments/subscription/${id}/cancel`),
  refundTransaction: (id, data) => api.post(`/payments/transactions/${id}/refund`, data),
  getAdminAnalytics: () => api.get('/payments/admin/analytics'),
  getPlans: () => api.get('/payments/plans'),
  createOrder: (data) => api.post('/payments/create-order', data),
  verify: (data) => api.post('/payments/verify', data),
  verifyStripe: (data) => api.post('/payments/verify-stripe', data),
  webhook: (data) => api.post('/payments/webhook', data),
  applyCoupon: (data) => api.post('/payments/apply-coupon', data),
  getActiveCoupons: () => api.get('/payments/coupons/active'),
  getInvoice: (transactionId) => api.get(`/payments/invoice/${transactionId}`, { responseType: 'blob' }),
  upgradeListing: (data) => api.post('/payments/upgrade-listing/order', data),
  verifyUpgradeListing: (data) => api.post('/payments/upgrade-listing/verify', data),
  getMySubscription: () => api.get('/payments/subscription/my'),
  getHistory: () => api.get('/payments/subscription/history'),
  cancelSubscription: (id) => api.put(`/payments/subscription/${id}/cancel`),
  renewSubscription: () => api.post('/payments/subscription/renew'),
  requestRefund: (transactionId, data) => api.post(`/payments/transactions/${transactionId}/refund`, data),
};

export const reviewAPI = {
  getAll: (params) => api.get('/reviews', { params }),
  create: (data) => api.post('/reviews', data),
  patch: (id, data) => api.patch(`/reviews/${id}`, data),
  update: (id, data) => api.put(`/reviews/${id}`, data),
  delete: (id) => api.delete(`/reviews/${id}`),
  reply: (id, data) => api.post(`/reviews/${id}/reply`, data),
  markHelpful: (id) => api.post(`/reviews/${id}/helpful`),
  getAll: (params) => api.get('/reviews', { params }),
  create: (data) => api.post('/reviews', data),
  update: (id, data) => api.put(`/reviews/${id}`, data),
  patchReview: (id, data) => api.patch(`/reviews/${id}`, data),
  delete: (id) => api.delete(`/reviews/${id}`),
  markHelpful: (id) => api.post(`/reviews/${id}/helpful`),
  reply: (id, data) => api.post(`/reviews/${id}/reply`, data),
  getMyReviews: (params) => api.get('/reviews/my-reviews', { params }),
};

export const newsletterAPI = {
  // Public subscription
  subscribe: (data) => api.post('/newsletter/subscribe', data),
  // Public unsubscription
  unsubscribe: (data) => api.post('/newsletter/unsubscribe', data),
  // Admin list of subscribers (optional)
  getSubscribers: (params) => api.get('/newsletter/subscribers', { params })
};

export const supportAPI = {
  updateTicketStatus: (id, data) => api.patch(`/support/tickets/${id}/status`, data),
  createTicket: (data) => api.post('/support/tickets', data),
  getMyTickets: (params) => api.get('/support/tickets/my-tickets', { params }),
  getTicket: (id) => api.get(`/support/tickets/${id}`),
  addReply: (ticketId, data) => api.post(`/support/tickets/${ticketId}/reply`, data),
  updateStatus: (ticketId, data) => api.patch(`/support/tickets/${ticketId}/status`, data),
  adminGetAll: (params) => api.get('/support/admin/tickets', { params }),
  escalate: (id, data) => api.post(`/support/tickets/${id}/escalate`, data),
  getSlaBreached: (params) => api.get('/support/admin/tickets/sla-breached', { params }),
  reply: (id, data) => api.post(`/support/tickets/${id}/reply`, data),
  getAdminTickets: (params) => api.get('/support/admin/tickets', { params })
};

export const uploadAPI = {
  uploadDirectFile: async (file, targetFolder = 'property-images', onProgress) => {
    // 1. Client-side size guard
    const MAX_IMG_BYTES = Number(process.env.NEXT_PUBLIC_MAX_FILE_SIZE_MB || 10) * 1024 * 1024;
    const MAX_VID_BYTES = Number(process.env.NEXT_PUBLIC_MAX_VIDEO_SIZE_MB || 100) * 1024 * 1024;
    const MAX_DOC_BYTES = 25 * 1024 * 1024;

    let limitBytes = MAX_IMG_BYTES;
    if (targetFolder === 'property-videos') limitBytes = MAX_VID_BYTES;
    else if (targetFolder === 'documents' || targetFolder === 'brochures') limitBytes = MAX_DOC_BYTES;

    if (file.size > limitBytes) {
      const limitMb = Math.round(limitBytes / (1024 * 1024));
      throw new Error(`File "${file.name}" exceeds maximum allowed limit of ${limitMb}MB`);
    }

    // 2. Request Presigned URL from Backend (Backend also verifies file size against env limits)
    const presignedRes = await api.post('/uploads/presigned-url', {
      filename: file.name,
      contentType: file.type || 'application/octet-stream',
      targetFolder,
      fileSize: file.size,
    });

    const data = presignedRes.data?.data;
    if (data?.uploadUrl && (data.method === 'PUT' || data.uploadUrl.includes('amazonaws.com') || data.uploadUrl.includes('s3'))) {
      // 3. Upload binary directly to S3 via PUT (Bypasses Nginx proxy limits completely)
      await axios.put(data.uploadUrl, file, {
        headers: {
          'Content-Type': file.type || 'application/octet-stream',
          ...(data.headers || {}),
        },
        onUploadProgress: onProgress,
      });

      // Always construct real S3 URL directly from uploadUrl or key (never trust placeholder cloudfrontUrl)
      const cleanKey = (data.key || '').replace(/^\/+/, '');
      const s3Url = data.uploadUrl && data.uploadUrl.startsWith('https://') && data.uploadUrl.includes('amazonaws.com')
        ? data.uploadUrl.split('?')[0]
        : `https://real-estate-marketplace-uploads.s3.ap-south-1.amazonaws.com/${cleanKey}`;

      return {
        url: s3Url,
        key: data.key,
        originalname: file.name,
        size: file.size,
        mimetype: file.type,
      };
    }

    throw new Error('Direct upload URL unavailable');
  },

  uploadWithPresignedFallback: async (formData, targetFolder, serverEndpoint, config) => {
    // Extract files from formData
    const files = [];
    if (formData && typeof formData.entries === 'function') {
      for (const [_, val] of formData.entries()) {
        if (val && typeof val === 'object' && val.name && typeof val.slice === 'function') {
          files.push(val);
        }
      }
    }

    if (files.length > 0) {
      try {
        const results = [];
        for (const file of files) {
          const item = await uploadAPI.uploadDirectFile(file, targetFolder, config?.onUploadProgress);
          results.push(item);
        }
        const urls = results.map(r => r.url);
        return {
          data: {
            success: true,
            data: results,
            urls,
            url: urls[0],
          },
        };
      } catch (err) {
        if (err.message && err.message.includes('exceeds maximum allowed limit')) {
          throw err;
        }
        console.warn(`Direct presigned upload for ${targetFolder} failed, falling back to server route:`, err);
      }
    }

    // Server fallback
    const serverRes = await api.post(serverEndpoint, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      ...config,
    });

    if (serverRes.data?.data && Array.isArray(serverRes.data.data)) {
      serverRes.data.data = serverRes.data.data.map((item) => {
        let u = item.url;
        if (u && (u.includes('cloudfront.net') || u.includes('your-production-cloudfront-id') || u.startsWith('/uploads'))) {
          const key = u.includes('/uploads/') ? 'uploads/' + u.split('/uploads/')[1] : u.replace(/^https?:\/\/[^\/]+\//, '');
          u = `https://real-estate-marketplace-uploads.s3.ap-south-1.amazonaws.com/${key.replace(/^\/+/, '')}`;
        }
        return { ...item, url: u };
      });
      if (serverRes.data.urls) {
        serverRes.data.urls = serverRes.data.data.map((i) => i.url);
        serverRes.data.url = serverRes.data.urls[0];
      }
    }

    return serverRes;
  },

  deleteKey: (key) => api.delete(`/uploads/${key}`),
  deleteAll: (data) => api.delete('/uploads', { data }),
  uploadSingle: (formData) => uploadAPI.uploadWithPresignedFallback(formData, 'documents', '/uploads/single'),
  uploadMultiple: (formData) => uploadAPI.uploadWithPresignedFallback(formData, 'documents', '/uploads/multiple'),
  propertyImages: (formData, config) => uploadAPI.uploadWithPresignedFallback(formData, 'property-images', '/uploads/property-images', config),
  propertyVideos: (formData, config) => uploadAPI.uploadWithPresignedFallback(formData, 'property-videos', '/uploads/property-videos', config),
  documents: (formData, config) => uploadAPI.uploadWithPresignedFallback(formData, 'documents', '/uploads/documents', config),
  profileImage: (formData) => uploadAPI.uploadWithPresignedFallback(formData, 'profile-image', '/uploads/profile-image'),
  uploadPropertyImages: (formData) => uploadAPI.uploadWithPresignedFallback(formData, 'property-images', '/uploads/property-images'),
  uploadProfileImage: (formData) => uploadAPI.uploadWithPresignedFallback(formData, 'profile-image', '/uploads/profile-image'),
  uploadDocuments: (formData) => uploadAPI.uploadWithPresignedFallback(formData, 'documents', '/uploads/documents'),
  uploadBrochures: (formData) => uploadAPI.uploadWithPresignedFallback(formData, 'brochures', '/uploads/brochures'),
  uploadPropertyVideos: (formData) => uploadAPI.uploadWithPresignedFallback(formData, 'property-videos', '/uploads/property-videos'),
  uploadPriceSheet: (formData) => uploadAPI.uploadWithPresignedFallback(formData, 'documents', '/uploads/price-sheet'),
  getPresignedUrl: (data) => api.post('/uploads/presigned-url', data),
  uploadDocumentSecure: (formData) => api.post('/uploads/document-secure', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  deleteFile: (key) => api.delete(`/uploads/${key}`),
  uploadVideo: async (file, onProgress) => {
    const item = await uploadAPI.uploadDirectFile(file, 'property-videos', onProgress);
    return item.url;
  },
};



export const userAPI = {
  updateProfilePut: (data) => api.put('/users/profile', data),
  saveProperty: (propertyId) => api.post(`/users/save-property/${propertyId}`),
  saveVendor: (vendorId) => api.post(`/users/saved-vendors/${vendorId}`),
  unsaveVendor: (vendorId) => api.delete(`/users/saved-vendors/${vendorId}`),
  deleteAddress: (addressId) => api.delete(`/users/addresses/${addressId}`),
  getAll: (params) => api.get('/users', { params }),
  getById: (id) => api.get(`/users/${id}`),
  patchUser: (id, data) => api.patch(`/users/${id}`, data),
  deleteUser: (id) => api.delete(`/users/${id}`),
  backfillIds: () => api.post('/users/backfill-ids'),
  getProfile: () => api.get('/users/profile'),
  getMe: () => api.get('/users/profile'),
  deleteMe: () => api.delete('/users/me'),
  getKYCStatus: () => api.get('/users/kyc/status'),
  submitKYC: (data) => api.post('/users/kyc', data),
  updatePreferences: (data) => api.put('/users/preferences', data),
  patchProfile: (data) => api.patch('/users/profile', data),
  getAddresses: () => api.get('/users/addresses'),
  addAddress: (data) => api.post('/users/addresses', data),
  deleteAddress: (id) => api.delete(`/users/addresses/${id}`),
  getSearchHistory: () => api.get('/users/search-history'),
  clearSearchHistory: () => api.delete('/users/search-history'),
  changePasswordV2: (data) => api.post('/users/change-password', data),
  saveSearch: (data) => api.post('/users/save-search', data),
  saveVendor: (id) => api.post(`/users/saved-vendors/${id}`),
  unsaveVendor: (id) => api.delete(`/users/saved-vendors/${id}`),
  getSavedVendors: () => api.get('/users/saved-vendors'),
};

export const analyticsAPI = {
  getDashboard: () => api.get('/analytics/dashboard'),
  getHotspots: (params) => api.get('/analytics/hotspots', { params }),
  getForecast: (locality, params) => api.get(`/analytics/forecast/${encodeURIComponent(locality)}`, { params }),
};

export const savedSearchAPI = {
  getAll: () => api.get('/saved-searches'),
  create: (data) => api.post('/saved-searches', data),
  update: (id, data) => api.put(`/saved-searches/${id}`, data),
  delete: (id) => api.delete(`/saved-searches/${id}`),
};

export const chatAPI = {
  startConversation: (data) => api.post('/chat/conversations', data),
  getUserConversations: (params) => api.get('/chat/conversations', { params }),
  getConversation: (id) => api.get(`/chat/conversations/${id}`),
  getMessages: (conversationId, params) => api.get(`/chat/conversations/${conversationId}/messages`, { params }),
  sendMessage: (conversationId, data) => api.post(`/chat/conversations/${conversationId}/messages`, data),
  sendAttachment: (conversationId, formData, config = {}) => api.post(`/chat/conversations/${conversationId}/attachment`, formData, { headers: { 'Content-Type': 'multipart/form-data' }, ...config }),
  markAsRead: (conversationId) => api.patch(`/chat/conversations/${conversationId}/read`),
};

export const comparisonAPI = {
  compare: (data) => api.post('/comparisons', data),
};


export const leadWebhookAPI = {
  getAll: () => api.get('/leads/webhooks'),
  create: (data) => api.post('/leads/webhooks', data),
  test: (id) => api.post(`/leads/webhooks/${id}/test`),
  delete: (id) => api.delete(`/leads/webhooks/${id}`),
};

export const contentAPI = {
  getArticles: (params) => api.get('/content', { params }),
  getArticle: (slug) => api.get(`/content/${slug}`),
  getFeatured: () => api.get('/content/featured'),
  getTrending: () => api.get('/content/trending'),
  getCategories: () => api.get('/content/categories'),
  getCities: () => api.get('/content/locations/cities'),
};

export const adAPI = {
  getPlacementsCatalog: () => api.get('/ads/placements'),
  getActiveAds: (params) => api.get('/ads/active', { params }),
  getSponsoredListings: (params) => api.get('/ads/sponsored-listings', { params }),
  clickCampaign: (id) => api.post(`/ads/${id}/click`),
  recordImpression: (id) => api.post(`/ads/${id}/impression`),
  batchImpressions: (data) => api.post(`/ads/impressions/batch`, data),
  clickVariant: (id, creativeId) => api.post(`/ads/${id}/creatives/${creativeId}/click`),
  recordVariantImpression: (id, creativeId) => api.post(`/ads/${id}/creatives/${creativeId}/impression`),
  getMyAds: (params) => api.get('/ads/my-ads', { params }),
  getCampaign: (id) => api.get(`/ads/${id}`),
  getAnalytics: (id) => api.get(`/ads/${id}/analytics`),
  getAbTest: (id) => api.get(`/ads/${id}/ab-test`),
  createCampaign: (data) => api.post('/ads', data),
  updateCampaign: (id, data) => api.patch(`/ads/${id}`, data),
  updateStatus: (id, status) => api.patch(`/ads/${id}/status`, { status }),
  deleteCampaign: (id) => api.delete(`/ads/${id}`),
  addCreative: (id, data) => api.post(`/ads/${id}/creatives`, data),
  updateCreative: (id, creativeId, data) => api.patch(`/ads/${id}/creatives/${creativeId}`, data),
  deleteCreative: (id, creativeId) => api.delete(`/ads/${id}/creatives/${creativeId}`),
  getAdminOverview: (params) => api.get('/ads/admin/overview', { params }),
  getAdminAdsList: (params) => api.get('/ads/my-ads', { params }),
  approveAd: (id, data) => api.patch(`/ads/${id}`, data),
  rejectAd: (id, data) => api.patch(`/ads/${id}/status`, { status: 'paused' }),
  updatePriority: (id, data) => api.patch(`/ads/${id}`, data),
};

export const notificationsAPI = notificationAPI;

export const adminAPI = {
  getReportedEntities: () => api.get('/admin/reported-entities'),
  verifyProperty: (propertyId, data) => api.patch(`/admin/properties/${propertyId}/verify`, data),
  verifyUserBadge: (userId, data) => api.put(`/admin/users/${userId}/verify-badge`, data),
  getRevenue: () => api.get('/admin/revenue'),
  assignRole: (userId, data) => api.post(`/admin/users/${userId}/assign-role`, data),
  getEntity: (type, id) => api.get(`/admin/entities/${type}/${id}`),
  // Dashboard & Analytics
  getDashboard: () => api.get('/admin/dashboard-stats'),
  getAnalytics: (params) => api.get('/analytics', { params }), // Use global analytics route if /admin doesn't have it
  getRevenue: (params) => api.get('/payments/admin/analytics', { params }),

  // KYC & Verification
  getPendingKYC: (params) => api.get('/admin/kyc/pending', { params }),
  approveKYC: (id) => api.patch(`/admin/kyc/${id}/approve`),
  rejectKYC: (id, reason) => api.patch(`/admin/kyc/${id}/reject`, { reason }),

  // Moderation
  getModerationQueue: () => api.get('/admin/moderation-queue'),
  moderateProperty: (id, data) => api.patch(`/admin/properties/${id}/verify`, data),
  bulkApprove: (data) => api.post('/admin/bulk-approve', data),
  moderateEntity: (type, id, data) => api.put(`/admin/entities/${type}/${id}`, data),
  getReportedEntities: (params) => api.get('/admin/reported-entities', { params }), // Fallback/maybe generic entity filter
  
  // Entity Management (Generic)
  listEntities: (type, params) => api.get(`/admin/entities/${type}`, { params }),
  deleteEntity: (type, id) => api.delete(`/admin/entities/${type}/${id}`),

  // Audit Logs
  getAuditLogs: (params) => api.get('/admin/audit-logs', { params }),

  // Users & Roles
  getUsers: (params) => api.get('/admin/entities/users', { params }),
  createUser: (data) => api.post('/users', data),
  updateUser: (id, data) => api.put(`/admin/entities/users/${id}`, data),
  verifyUserBadge: (id, isVerified) => api.put(`/admin/users/${id}/verify-badge`, { isVerified }),
  assignRole: (id, roleId) => api.post(`/admin/users/${id}/assign-role`, { roleId }),
  banUser: (id, reason = 'Banned by administrator') => api.post(`/users/${id}/ban`, { reason }),
  unbanUser: (id) => api.post(`/users/${id}/unban`),
  
  getRoles: () => api.get('/admin/roles'),
  getRole: (id) => api.get(`/admin/roles/${id}`),
  createRole: (data) => api.post('/admin/roles', data),
  updateRole: (id, data) => api.put(`/admin/roles/${id}`, data),
  deleteRole: (id) => api.delete(`/admin/roles/${id}`),
  getPermissions: () => api.get('/roles/permissions'),

  // Subscriptions
  getSubscriptions: (params) => api.get('/admin/subscriptions', { params }),

  // Settings & Exports
  manageSEO: (data) => api.post('/admin/seo', data),
  manageBanners: (data) => api.post('/admin/banners', data),
  exportData: (params) => api.get('/admin/export', { params }),
};

export const qaAPI = {
  getQuestions: (params) => api.get('/qa/questions', { params }),
  getQuestion: (id) => api.get(`/qa/questions/${id}`),
  askQuestion: (data) => api.post('/qa/questions', data),
  updateQuestion: (id, data) => api.patch(`/qa/questions/${id}`, data),
  deleteQuestion: (id) => api.delete(`/qa/questions/${id}`),
  toggleHelpfulQuestion: (id) => api.post(`/qa/questions/${id}/helpful`),
  pinQuestion: (id, isPinned) => api.patch(`/qa/questions/${id}/pin`, { isPinned }),
  updateQuestionStatus: (id, status) => api.patch(`/qa/questions/${id}/status`, { status }),
  reportQuestion: (id, data) => api.post(`/qa/questions/${id}/report`, data),
  postAnswer: (id, data) => api.post(`/qa/questions/${id}/answers`, data),
  updateAnswer: (id, answerId, data) => api.patch(`/qa/questions/${id}/answers/${answerId}`, data),
  deleteAnswer: (id, answerId) => api.delete(`/qa/questions/${id}/answers/${answerId}`),
  toggleHelpfulAnswer: (id, answerId) => api.post(`/qa/questions/${id}/answers/${answerId}/helpful`),
  acceptAnswer: (id, answerId) => api.post(`/qa/questions/${id}/answers/${answerId}/accept`),
  reportAnswer: (id, answerId, data) => api.post(`/qa/questions/${id}/answers/${answerId}/report`, data),
  getStats: (targetType, targetId) => api.get(`/qa/stats/${targetType}/${targetId}`),
  getMyQuestions: () => api.get('/qa/my-questions'),
  getMyAssigned: () => api.get('/qa/my-assigned'),
};


export default api;


export const healthAPI = {
  check: () => api.get('/health')
};

export const requirementAPI = {
  create: (data) => api.post('/requirements', data),
  createPublic: (data) => api.post('/requirements/public', data),
  getAll: (params) => api.get('/requirements', { params }),
  getMy: (params) => api.get('/requirements/me', { params }),
  update: (id, data) => api.patch(`/requirements/${id}`, data),
  delete: (id) => api.delete(`/requirements/${id}`),
  pitch: (id, data) => api.post(`/requirements/${id}/pitch`, data),
};

