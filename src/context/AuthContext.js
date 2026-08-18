'use client';
import { createContext, useContext, useState, useEffect } from 'react';
import { authAPI, vendorAPI, vendorAuthAPI } from '@/services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) { setLoading(false); return; }
      
      let isVendor = false;
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        isVendor = payload.role === 'vendor' || payload.user?.role === 'vendor';
      } catch (e) {}
      
      if (isVendor) {
        const { data } = await vendorAPI.getMyProfile();
        setUser(data.data?.vendor || data.data);
      } else {
        const { data } = await authAPI.getMe();
        setUser(data.data?.user || data.data);
      }
    } catch {
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password, isVendor = false) => {
    const response = isVendor ? await vendorAuthAPI.login({ email, password }) : await authAPI.login({ email, password });
    const payload = response.data.data;
    localStorage.setItem('token', payload.accessToken);
    localStorage.setItem('refreshToken', payload.refreshToken);
    setUser(payload.user || payload.vendor);
    return payload;
  };

  const register = async (formData) => {
    const response = await authAPI.register(formData);
    const payload = response.data.data;
    localStorage.setItem('token', payload.accessToken);
    localStorage.setItem('refreshToken', payload.refreshToken);
    setUser(payload.user);
    return payload;
  };

  const logout = async () => {
    try { await authAPI.logout(); } catch {}
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    setUser(null);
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
