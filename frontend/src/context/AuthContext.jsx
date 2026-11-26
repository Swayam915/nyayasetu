import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiFetch, TOKEN_KEY, USER_KEY } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const handleAuthChange = () => {
      setToken(localStorage.getItem(TOKEN_KEY));
      try {
        const raw = localStorage.getItem(USER_KEY);
        setUser(raw ? JSON.parse(raw) : null);
      } catch {
        setUser(null);
      }
    };

    window.addEventListener('auth-change', handleAuthChange);
    setLoading(false);

    return () => window.removeEventListener('auth-change', handleAuthChange);
  }, []);

  const login = async (email, password, role) => {
    const res = await apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password, role })
    });

    if (res.data.success && res.data.token) {
      localStorage.setItem(TOKEN_KEY, res.data.token);
      localStorage.setItem(USER_KEY, JSON.stringify(res.data.user));
      setToken(res.data.token);
      setUser(res.data.user);
    }

    return res.data;
  };

  const register = async (userData) => {
    const res = await apiFetch('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData)
    });

    if (res.data.success && res.data.token) {
      localStorage.setItem(TOKEN_KEY, res.data.token);
      localStorage.setItem(USER_KEY, JSON.stringify(res.data.user));
      setToken(res.data.token);
      setUser(res.data.user);
    }

    return res.data;
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
  };

  const updateProfile = async (updates) => {
    const res = await apiFetch('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(updates)
    });

    if (res.data.success && res.data.user) {
      const merged = { ...user, ...res.data.user };
      localStorage.setItem(USER_KEY, JSON.stringify(merged));
      setUser(merged);
    }

    return res.data;
  };

  const getDashboardPath = (userRole = user?.role) => {
    switch (userRole) {
      case 'admin':
        return '/admin/dashboard';
      case 'lawyer':
        return '/lawyer/dashboard';
      default:
        return '/dashboard';
    }
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        role: user?.role || null,
        isAuthenticated: !!(token && user),
        loading,
        login,
        register,
        logout,
        updateProfile,
        getDashboardPath
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
