import React, { createContext, useState, useEffect, useContext } from 'react';
import adminService from '../services/adminService';
import { AuthContext } from './AuthContext';
import { useSnackbar } from 'notistack';

export const AdminContext = createContext();

export const AdminProvider = ({ children }) => {
  const [users, setUsers] = useState([]);
  const [userStats, setUserStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const { isAuthenticated, isAdmin } = useContext(AuthContext);
  const { enqueueSnackbar } = useSnackbar();

  useEffect(() => {
    if (isAuthenticated && isAdmin) {
      fetchUsers();
      fetchUserStats();
    }
  }, [isAuthenticated, isAdmin]);

  const fetchUsers = async () => {
    if (!isAdmin) return;
    
    setLoading(true);
    try {
      const response = await adminService.getAllUsers();
      setUsers(response);
    } catch (error) {
      console.error('Error fetching users:', error);
      enqueueSnackbar('Failed to load users', { variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const fetchUserStats = async () => {
    if (!isAdmin) return;
    
    setLoading(true);
    try {
      const response = await adminService.getUserStats();
      setUserStats(response);
    } catch (error) {
      console.error('Error fetching user stats:', error);
      enqueueSnackbar('Failed to load user statistics', { variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const createUser = async (userData) => {
    if (!isAdmin) return false;
    
    setLoading(true);
    try {
      const response = await adminService.createUser(userData);
      setUsers([...users, response]);
      await fetchUserStats();
      enqueueSnackbar('User created successfully', { variant: 'success' });
      return true;
    } catch (error) {
      console.error('Error creating user:', error);
      enqueueSnackbar(error.response?.data?.detail || 'Failed to create user', { variant: 'error' });
      return false;
    } finally {
      setLoading(false);
    }
  };

  const updateUser = async (userId, userData) => {
    if (!isAdmin) return false;
    
    setLoading(true);
    try {
      const response = await adminService.updateUser(userId, userData);
      setUsers(users.map(user => user.id === userId ? response : user));
      await fetchUserStats();
      enqueueSnackbar('User updated successfully', { variant: 'success' });
      return true;
    } catch (error) {
      console.error('Error updating user:', error);
      enqueueSnackbar(error.response?.data?.detail || 'Failed to update user', { variant: 'error' });
      return false;
    } finally {
      setLoading(false);
    }
  };

  const deleteUser = async (userId) => {
    if (!isAdmin) return false;
    
    setLoading(true);
    try {
      await adminService.deleteUser(userId);
      setUsers(users.filter(user => user.id !== userId));
      await fetchUserStats();
      enqueueSnackbar('User deleted successfully', { variant: 'success' });
      return true;
    } catch (error) {
      console.error('Error deleting user:', error);
      enqueueSnackbar(error.response?.data?.detail || 'Failed to delete user', { variant: 'error' });
      return false;
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminContext.Provider value={{ 
      users,
      userStats,
      loading,
      fetchUsers,
      fetchUserStats,
      createUser,
      updateUser,
      deleteUser
    }}>
      {children}
    </AdminContext.Provider>
  );
};
