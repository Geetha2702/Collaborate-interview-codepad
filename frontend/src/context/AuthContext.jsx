import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { disconnectSocket } from '../services/socket';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('codepad_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('codepad_token') || null);
  const [loading, setLoading] = useState(true);

  const verifySession = useCallback(async () => {
    const savedToken = localStorage.getItem('codepad_token');
    if (!savedToken) {
      setLoading(false);
      return;
    }
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
      setToken(savedToken);
      localStorage.setItem('codepad_user', JSON.stringify(data.user));
    } catch {
      localStorage.removeItem('codepad_token');
      localStorage.removeItem('codepad_user');
      setUser(null);
      setToken(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    verifySession();
  }, [verifySession]);

  const register = async (name, email, password, role = 'interviewer') => {
    const { data } = await api.post('/auth/register', { name, email, password, role });
    localStorage.setItem('codepad_token', data.token);
    localStorage.setItem('codepad_user', JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('codepad_token', data.token);
    localStorage.setItem('codepad_user', JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    disconnectSocket();
    localStorage.removeItem('codepad_token');
    localStorage.removeItem('codepad_user');
    setToken(null);
    setUser(null);
  };

  const updateUser = (updated) => {
    setUser(updated);
    localStorage.setItem('codepad_user', JSON.stringify(updated));
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, isAuthenticated: !!user, register, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
