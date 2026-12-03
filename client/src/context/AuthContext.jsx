import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [lawyerProfile, setLawyerProfile] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('jurislink_token') || null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadUser = async () => {
      if (!token) {
        setIsLoading(false);
        return;
      }

      try {
        const res = await api.get('/auth/me');
        if (res.data.success) {
          setUser(res.data.user);
          if (res.data.lawyerProfile) {
            setLawyerProfile(res.data.lawyerProfile);
          }
        }
      } catch (err) {
        console.error('Failed to load user session:', err);
        logout();
      } finally {
        setIsLoading(false);
      }
    };

    loadUser();
  }, [token]);

  const login = async (email, password) => {
    setIsLoading(true);
    try {
      const res = await api.post('/auth/login', { email, password });
      if (res.data.success) {
        const { token: newToken, user: newUser, lawyerProfile: newLawyerProfile } = res.data;
        localStorage.setItem('jurislink_token', newToken);
        setToken(newToken);
        setUser(newUser);
        setLawyerProfile(newLawyerProfile || null);
        return { success: true, user: newUser };
      }
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || 'Login failed. Please verify your credentials.',
      };
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (userData) => {
    setIsLoading(true);
    try {
      const res = await api.post('/auth/register', userData);
      if (res.data.success) {
        const { token: newToken, user: newUser, lawyerProfile: newLawyerProfile } = res.data;
        localStorage.setItem('jurislink_token', newToken);
        setToken(newToken);
        setUser(newUser);
        setLawyerProfile(newLawyerProfile || null);
        return { success: true, user: newUser };
      }
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || 'Registration failed. Please try again.',
      };
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('jurislink_token');
    localStorage.removeItem('jurislink_user');
    setToken(null);
    setUser(null);
    setLawyerProfile(null);
  };

  const updateUser = (updatedUser) => {
    setUser((prev) => ({ ...prev, ...updatedUser }));
  };

  const updateLawyerProfile = (updatedProfile) => {
    setLawyerProfile((prev) => ({ ...prev, ...updatedProfile }));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        lawyerProfile,
        token,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        logout,
        updateUser,
        updateLawyerProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
