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
      
      try {
        const { data } = await authAPI.getMe();
        setUser(data.data?.user || data.data);
      } catch (err) {
        try {
          const { data: vendorData } = await vendorAPI.getMyProfile();
          setUser(vendorData.data?.vendor || vendorData.data);
        } catch (vendorErr) {
          throw err;
        }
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
