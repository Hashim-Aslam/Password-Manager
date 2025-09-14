import React, { createContext, useState, useEffect } from 'react';
import authService from '../services/authService';
import { jwtDecode } from 'jwt-decode';
import { useSnackbar } from 'notistack';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const { enqueueSnackbar } = useSnackbar();

  useEffect(() => {
    const initAuth = async () => {
      try {
        const token = localStorage.getItem('token');
        if (token) {
          // Check if token is expired
          const decodedToken = jwtDecode(token);
          const currentTime = Date.now() / 1000;
          
          if (decodedToken.exp < currentTime) {
            // Token expired
            logout();
            return;
          }
          
          // Token is valid
          const userResponse = await authService.getCurrentUser();
          setCurrentUser(userResponse);
          setIsAuthenticated(true);
          setIsAdmin(userResponse.role === 'admin');
        }
      } catch (error) {
        console.error('Authentication error:', error);
        logout();
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, []);

  const login = async (email, password) => {
    try {
      const response = await authService.login(email, password);
      localStorage.setItem('token', response.access_token);
      
      const userResponse = await authService.getCurrentUser();
      setCurrentUser(userResponse);
      setIsAuthenticated(true);
      setIsAdmin(userResponse.role === 'admin');
      
      enqueueSnackbar('Login successful', { variant: 'success' });
      return true;
    } catch (error) {
      console.error('Login error:', error);
      enqueueSnackbar(error.response?.data?.detail || 'Login failed', { variant: 'error' });
      return false;
    }
  };

  const register = async (userData) => {
    try {
      await authService.register(userData);
      enqueueSnackbar('Registration successful! Please login.', { variant: 'success' });
      return true;
    } catch (error) {
      console.error('Registration error:', error);
      enqueueSnackbar(error.response?.data?.detail || 'Registration failed', { variant: 'error' });
      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setCurrentUser(null);
    setIsAuthenticated(false);
    setIsAdmin(false);
  };

  return (
    <AuthContext.Provider value={{ 
      currentUser, 
      isAuthenticated, 
      isAdmin,
      loading,
      login,
      register,
      logout
    }}>
      {children}
    </AuthContext.Provider>
  );
};
