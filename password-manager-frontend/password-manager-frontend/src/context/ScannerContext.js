import React, { createContext, useState, useEffect, useContext } from 'react';
import scannerService from '../services/scannerService';
import { AuthContext } from './AuthContext';
import { useSnackbar } from 'notistack';

export const ScannerContext = createContext();

export const ScannerProvider = ({ children }) => {
  const [scanHistory, setScanHistory] = useState([]);
  const [currentScan, setCurrentScan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [scanning, setScanning] = useState(false);
  const { isAuthenticated } = useContext(AuthContext);
  const { enqueueSnackbar } = useSnackbar();

  useEffect(() => {
    if (isAuthenticated) {
      fetchScanHistory();
    }
  }, [isAuthenticated]);

  const fetchScanHistory = async () => {
    setLoading(true);
    try {
      const response = await scannerService.getScanHistory();
      setScanHistory(response);
    } catch (error) {
      console.error('Error fetching scan history:', error);
      enqueueSnackbar('Failed to load scan history', { variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const getScanResult = async (scanId) => {
    setLoading(true);
    try {
      const response = await scannerService.getScanResult(scanId);
      return response;
    } catch (error) {
      console.error('Error fetching scan result:', error);
      enqueueSnackbar('Failed to load scan result', { variant: 'error' });
      return null;
    } finally {
      setLoading(false);
    }
  };

  const runScan = async (scanData) => {
    setScanning(true);
    try {
      const response = await scannerService.runScan(scanData);
      setCurrentScan(response);
      await fetchScanHistory(); // Refresh the history
      enqueueSnackbar('Scan completed successfully', { variant: 'success' });
      return response;
    } catch (error) {
      console.error('Error running scan:', error);
      enqueueSnackbar(error.response?.data?.detail || 'Failed to run scan', { variant: 'error' });
      return null;
    } finally {
      setScanning(false);
    }
  };

  const deleteScanResult = async (scanId) => {
    setLoading(true);
    try {
      await scannerService.deleteScanResult(scanId);
      setScanHistory(scanHistory.filter(scan => scan.id !== scanId));
      if (currentScan && currentScan.id === scanId) {
        setCurrentScan(null);
      }
      enqueueSnackbar('Scan result deleted successfully', { variant: 'success' });
      return true;
    } catch (error) {
      console.error('Error deleting scan result:', error);
      enqueueSnackbar(error.response?.data?.detail || 'Failed to delete scan result', { variant: 'error' });
      return false;
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScannerContext.Provider value={{ 
      scanHistory,
      currentScan,
      loading,
      scanning,
      fetchScanHistory,
      getScanResult,
      runScan,
      deleteScanResult
    }}>
      {children}
    </ScannerContext.Provider>
  );
};
