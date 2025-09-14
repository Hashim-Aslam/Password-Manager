import React, { useContext } from 'react';
import { Box, Grid, Typography, Paper, Divider } from '@mui/material';
import {
  Password as PasswordIcon,
  Security as SecurityIcon,
  Warning as WarningIcon,
  CheckCircle as CheckCircleIcon,
  Lock as LockIcon,
  Visibility as VisibilityIcon
} from '@mui/icons-material';
import { AuthContext } from '../context/AuthContext';
import { PasswordContext, PasswordProvider } from '../context/PasswordContext';
import { ScannerContext, ScannerProvider } from '../context/ScannerContext';
import DashboardCard from '../components/common/DashboardCard';
import PasswordStatistics from '../components/PasswordManager/PasswordStatistics';

const DashboardContent = () => {
  const { currentUser } = useContext(AuthContext);
  const { credentials } = useContext(PasswordContext);
  const { scanHistory } = useContext(ScannerContext);
  const [vulnerabilitiesCount, setVulnerabilitiesCount] = React.useState(0);
  
  React.useEffect(() => {
    // Calculate total vulnerabilities from scan history
    if (scanHistory && scanHistory.length > 0) {
      const totalVulnerabilities = scanHistory.reduce((total, scan) => 
        total + (scan.report_data.total_vulnerabilities || 0), 0);
      setVulnerabilitiesCount(totalVulnerabilities);
    }
  }, [scanHistory]);

  return (
    <Box>
      <Box mb={3}>
        <Typography variant="h4" component="h1" gutterBottom>
          Welcome, {currentUser?.username}!
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Manage your passwords and scan for vulnerabilities in one place
        </Typography>
      </Box>
      
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <DashboardCard
            title="Credentials"
            value={credentials.length}
            description="Stored passwords"
            icon={<PasswordIcon />}
            color="primary"
            path="/passwords"
          />
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <DashboardCard
            title="Scans"
            value={scanHistory.length}
            description="Vulnerability scans"
            icon={<SecurityIcon />}
            color="secondary"
            path="/scanner"
          />
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <DashboardCard
            title="Vulnerabilities"
            value={vulnerabilitiesCount}
            description="Detected issues"
            icon={<WarningIcon />}
            color="error"
            path="/scanner"
          />
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <DashboardCard
            title="Security Score"
            value={credentials.length > 0 ? "85%" : "N/A"}
            description="Overall security rating"
            icon={<CheckCircleIcon />}
            color="success"
          />
        </Grid>
      </Grid>
      
      <Grid container spacing={3}>
        <Grid item xs={12} md={7}>
          <PasswordStatistics />
        </Grid>
        
        <Grid item xs={12} md={5}>
          <Paper sx={{ p: 3, height: '100%' }}>
            <Typography variant="h6" gutterBottom>
              Security Tips
            </Typography>
            <Divider sx={{ mb: 2 }} />
            
            <Box sx={{ '& > div': { mb: 2 } }}>
              <Box display="flex" alignItems="center">
                <LockIcon color="primary" sx={{ mr: 1 }} />
                <Typography variant="body1">
                  Use unique passwords for each site or application.
                </Typography>
              </Box>
              
              <Box display="flex" alignItems="center">
                <WarningIcon color="warning" sx={{ mr: 1 }} />
                <Typography variant="body1">
                  Change passwords that are older than 90 days.
                </Typography>
              </Box>
              
              <Box display="flex" alignItems="center">
                <SecurityIcon color="success" sx={{ mr: 1 }} />
                <Typography variant="body1">
                  Run vulnerability scans regularly to detect security issues.
                </Typography>
              </Box>
              
              <Box display="flex" alignItems="center">
                <VisibilityIcon color="info" sx={{ mr: 1 }} />
                <Typography variant="body1">
                  Never share your master password with anyone.
                </Typography>
              </Box>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

const Dashboard = () => {
  return (
    <PasswordProvider>
      <ScannerProvider>
        <DashboardContent />
      </ScannerProvider>
    </PasswordProvider>
  );
};

export default Dashboard;