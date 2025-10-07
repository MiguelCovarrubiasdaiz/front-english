'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '@/lib/api';

interface User {
  id: number;
  email: string;
  name: string;
  weeklyGoalHours?: number;
  createdAt?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (email: string, password: string, name: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  updateProfile: (data: { name?: string; weeklyGoalHours?: number }) => Promise<{ success: boolean; error?: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setLoading(false);
        return;
      }

      api.setToken(token);
      const response = await api.auth.getMe();


      if (response.user) {
        setUser(response.user);
      } else if (response.data?.user) {
        setUser(response.data.user);
      } else {
        localStorage.removeItem('token');
        api.setToken(null);
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      localStorage.removeItem('token');
      api.setToken(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    try {
      const response = await api.auth.login({ email, password });

      console.log('Login response:', response);

      if (response.token && response.user) {
        api.setToken(response.token);
        setUser(response.user);
        return { success: true };
      } else if (response.data?.token && response.data?.user) {
        api.setToken(response.data.token);
        setUser(response.data.user);
        return { success: true };
      } else {
        return { success: false, error: response.message || response.error || 'Login failed' };
      }
    } catch (error: any) {
      console.error('Login error:', error);
      return { success: false, error: error.message || 'Network error occurred' };
    }
  };

  const register = async (email: string, password: string, name: string) => {
    try {
      const response = await api.auth.register({ email, password, name });

      console.log('Register response:', response);

      if (response.token && response.user) {
        api.setToken(response.token);
        setUser(response.user);
        return { success: true };
      } else if (response.data?.token && response.data?.user) {
        api.setToken(response.data.token);
        setUser(response.data.user);
        return { success: true };
      } else {
        return { success: false, error: response.message || response.error || 'Registration failed' };
      }
    } catch (error: any) {
      console.error('Register error:', error);
      return { success: false, error: error.message || 'Network error occurred' };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    api.setToken(null);
    setUser(null);
  };

  const updateProfile = async (data: { name?: string; weeklyGoalHours?: number }) => {
    try {
      const response = await api.auth.updateProfile(data);

      if (response.data || response.message) {
        await checkAuth();
        return { success: true };
      } else {
        return { success: false, error: response.error || 'Update failed' };
      }
    } catch (error) {
      return { success: false, error: 'Network error occurred' };
    }
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    updateProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}