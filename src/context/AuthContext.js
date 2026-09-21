'use client';
import { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { authAPI, vendorAuthAPI } from '@/services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) { setLoading(false); return; }
      
      let jwtPayload = {};
      try {
        jwtPayload = JSON.parse(atob(token.split('.')[1]));
      } catch (e) {}
      
      const { data } = await authAPI.getMe();
      const userData = data.data?.user || data.data;
      
      if (jwtPayload.role && userData) {
        userData.role = jwtPayload.role;
        userData.permissions = jwtPayload.permissions || [];
      }
      
      setUser(userData);
    } catch {
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password, isVendor = false) => {
    const response = isVendor ? await vendorAuthAPI.login({ email, password }) : await authAPI.login({ email, password });
    const payload = response.data.data || response.data;
    const accessToken = payload.accessToken || payload.tokens?.accessToken || response.data.token;
    const refreshToken = payload.refreshToken || payload.tokens?.refreshToken;
    if (accessToken) localStorage.setItem('token', accessToken);
    if (refreshToken) localStorage.setItem('refreshToken', refreshToken);
    
    // Fetch user from /me to get populated role slug from JWT
    await checkAuth();
    
    return payload;
  };

  const register = async (formData) => {
    const response = await authAPI.register(formData);
    const payload = response.data.data || response.data;
    const accessToken = payload.accessToken || payload.tokens?.accessToken || response.data.token;
    const refreshToken = payload.refreshToken || payload.tokens?.refreshToken;
    if (accessToken) localStorage.setItem('token', accessToken);
    if (refreshToken) localStorage.setItem('refreshToken', refreshToken);
    
    // Fetch user from /me to get populated role slug from JWT
    await checkAuth();
    
    return payload;
  };

  const logout = async () => {
    try { await authAPI.logout(); } catch { }
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    setUser(null);
    router.push('/');
  };

  const updateUser = (updates) => setUser((prev) => ({ ...prev, ...updates }));

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser, checkAuth }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
