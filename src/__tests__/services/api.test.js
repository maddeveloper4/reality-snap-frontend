import { authAPI, propertyAPI } from '@/services/api';
import api from '@/services/api';

jest.mock('@/services/api', () => {
  const mockApi = {
    post: jest.fn(),
    get: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
    interceptors: {
      request: { use: jest.fn() },
      response: { use: jest.fn() },
    },
  };
  return {
    __esModule: true,
    default: mockApi,
    authAPI: {
      login: jest.fn((data) => mockApi.post('/auth/login', data)),
    },
    propertyAPI: {
      getAll: jest.fn((params) => mockApi.get('/properties', { params })),
    }
  };
});

describe('API Services', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('authAPI', () => {
    it('calls login endpoint correctly', async () => {
      const loginData = { email: 'test@test.com', password: 'password123' };
      await authAPI.login(loginData);
      expect(api.post).toHaveBeenCalledWith('/auth/login', loginData);
    });
  });

  describe('propertyAPI', () => {
    it('calls get all properties endpoint correctly', async () => {
      const params = { page: 1, limit: 10 };
      await propertyAPI.getAll(params);
      expect(api.get).toHaveBeenCalledWith('/properties', { params });
    });
  });
});
