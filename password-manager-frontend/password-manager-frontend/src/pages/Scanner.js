import React, { useState, useContext, useEffect } from 'react';
import { Grid, Box, Backdrop, CircularProgress, Typography } from '@mui/material';
import { ScannerProvider, ScannerContext } from '../context/ScannerContext';
import ScanForm from '../components/Scanner/ScanForm';
import ScanResults from '../components/Scanner/ScanResults';
import ScanHistory from '../components/Scanner/ScanHistory';

const ScannerContainer = () => {
  const { scanHistory, currentScan, loading, scanning, runScan, getScanResult, deleteScanResult } = useContext(ScannerContext);
  const [selectedScanId, setSelectedScanId] = useState(null);
  const [selectedScan, setSelectedScan] = useState(null);

  useEffect(() => {
    if (selectedScanId) {
      const fetchScanDetails = async () => {
        const result = await getScanResult(selectedScanId);
        setSelectedScan(result);
      };
      
      fetchScanDetails();
    } else if (currentScan) {
      setSelectedScan(currentScan);
    } else {
      setSelectedScan(null);
    }
  }, [selectedScanId, currentScan, getScanResult]);

  const handleSubmitScan = async (scanData) => {
    await runScan(scanData);
    setSelectedScanId(null); // Reset selected scan to show the new scan results
  };

  const handleViewScan = (scanId) => {
    setSelectedScanId(scanId);
  };

  const handleDeleteScan = async (scanId) => {
    await deleteScanResult(scanId);
    if (selectedScanId === scanId) {
      setSelectedScanId(null);
      setSelectedScan(null);
    }
  };

  const handleDownloadReport = () => {
    if (!selectedScan) return;
    
    // Create a formatted JSON string for download
    const reportData = JSON.stringify(selectedScan, null, 2);
    const blob = new Blob([reportData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    // Create a download link and trigger the download
    const a = document.createElement('a');
    a.href = url;
    a.download = `scan-report-${selectedScan.target}-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    
    // Clean up
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <Box>
      <Backdrop open={scanning} sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}>
        <Box sx={{ textAlign: 'center', color: 'white' }}>
          <CircularProgress color="inherit" />
          <Typography variant="h6" sx={{ mt: 2 }}>
            Scanning in progress...
          </Typography>
          <Typography variant="body2">
            This may take a few moments
          </Typography>
        </Box>
      </Backdrop>
      
      <Grid container spacing={3}>
        <Grid item xs={12} md={5}>
          <ScanForm onSubmit={handleSubmitScan} scanning={scanning} />
          
          <Box sx={{ mt: 3 }}>
            <ScanHistory 
              scanHistory={scanHistory} 
              onViewScan={handleViewScan} 
              onDeleteScan={handleDeleteScan}
            />
          </Box>
        </Grid>
        
        <Grid item xs={12} md={7}>
          {selectedScan && (
            <ScanResults 
              scanResult={selectedScan} 
              onDownload={handleDownloadReport}
            />
          )}
        </Grid>
      </Grid>
    </Box>
  );
};

const Scanner = () => {
  return (
    <ScannerProvider>
      <ScannerContainer />
    </ScannerProvider>
  );
};

export default Scanner;
