import React, { createContext, useState, useEffect, useContext } from 'react';
import passwordService from '../services/passwordService';
import { AuthContext } from './AuthContext';
import { useSnackbar } from 'notistack';

export const PasswordContext = createContext();

export const PasswordProvider = ({ children }) => {
  const [credentials, setCredentials] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { isAuthenticated } = useContext(AuthContext);
  const { enqueueSnackbar } = useSnackbar();

  useEffect(() => {
    if (isAuthenticated) {
      fetchCredentials();
    }
  }, [isAuthenticated]);

  const fetchCredentials = async () => {
    setLoading(true);
    try {
      const response = await passwordService.getAllCredentials();
      setCredentials(response);
      setError(null);
    } catch (error) {
      console.error('Error fetching credentials:', error);
      setError('Failed to load credentials');
      enqueueSnackbar('Failed to load credentials', { variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const addCredential = async (credentialData) => {
    setLoading(true);
    try {
      const response = await passwordService.createCredential(credentialData);
      setCredentials([...credentials, response]);
      enqueueSnackbar('Credential added successfully', { variant: 'success' });
      return true;
    } catch (error) {
      console.error('Error adding credential:', error);
      enqueueSnackbar(error.response?.data?.detail || 'Failed to add credential', { variant: 'error' });
      return false;
    } finally {
      setLoading(false);
    }
  };

  const updateCredential = async (id, credentialData) => {
    setLoading(true);
    try {
      const response = await passwordService.updateCredential(id, credentialData);
      setCredentials(credentials.map(cred => cred.id === id ? response : cred));
      enqueueSnackbar('Credential updated successfully', { variant: 'success' });
      return true;
    } catch (error) {
      console.error('Error updating credential:', error);
      enqueueSnackbar(error.response?.data?.detail || 'Failed to update credential', { variant: 'error' });
      return false;
    } finally {
      setLoading(false);
    }
  };

  const deleteCredential = async (id) => {
    setLoading(true);
    try {
      await passwordService.deleteCredential(id);
      setCredentials(credentials.filter(cred => cred.id !== id));
      enqueueSnackbar('Credential deleted successfully', { variant: 'success' });
      return true;
    } catch (error) {
      console.error('Error deleting credential:', error);
      enqueueSnackbar(error.response?.data?.detail || 'Failed to delete credential', { variant: 'error' });
      return false;
    } finally {
      setLoading(false);
    }
  };

  const generatePassword = async (options) => {
    try {
      const response = await passwordService.generatePassword(options);
      return response.password;
    } catch (error) {
      console.error('Error generating password:', error);
      enqueueSnackbar('Failed to generate password', { variant: 'error' });
      return null;
    }
  };

  return (
    <PasswordContext.Provider value={{ 
      credentials,
      loading,
      error,
      fetchCredentials,
      addCredential,
      updateCredential,
      deleteCredential,
      generatePassword
    }}>
      {children}
    </PasswordContext.Provider>
  );
};
