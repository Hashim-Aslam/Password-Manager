import React from 'react';
import {
  Box,
  Paper,
  Typography,
  Grid,
  Card,
  CardContent,
  CircularProgress
} from '@mui/material';
import {
  PeopleAlt,
  AdminPanelSettings,
  Person,
  Security
} from '@mui/icons-material';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Pie } from 'react-chartjs-2';

// Register Chart.js components
ChartJS.register(ArcElement, Tooltip, Legend);

const UserStats = ({ userStats, loading }) => {
  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
        <CircularProgress />
      </Box>
    );
  }

  if (!userStats) {
    return (
      <Paper sx={{ p: 3, textAlign: 'center' }}>
        <Typography variant="h6" color="text.secondary">
          No statistics available
        </Typography>
      </Paper>
    );
  }

  const { total_users, users_by_role } = userStats;

  // Prepare chart data
  const chartData = {
    labels: Object.keys(users_by_role).map(role => role.charAt(0).toUpperCase() + role.slice(1)),
    datasets: [
      {
        data: Object.values(users_by_role),
        backgroundColor: [
          '#673ab7', // Purple for admin
          '#2e7d32', // Green for user
          '#1976d2', // Blue for tester
          '#f57c00'  // Orange for other roles
        ],
        borderWidth: 1,
      },
    ],
  };

  const StatCard = ({ icon, title, value, color }) => (
    <Card>
      <CardContent>
        <Box display="flex" alignItems="center">
          <Box 
            sx={{ 
              mr: 2, 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              bgcolor: `${color}.light`,
              color: `${color}.dark`,
              borderRadius: '50%',
              p: 1,
              width: 56,
              height: 56
            }}
          >
            {icon}
          </Box>
          <Box>
            <Typography variant="h4" component="div">
              {value}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {title}
            </Typography>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );

  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h5" gutterBottom>
        User Statistics
      </Typography>
      
      <Grid container spacing={3}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard 
            icon={<PeopleAlt fontSize="large" />} 
            title="Total Users" 
            value={total_users}
            color="primary"
          />
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <StatCard 
            icon={<AdminPanelSettings fontSize="large" />} 
            title="Admins" 
            value={users_by_role.admin || 0}
            color="secondary"
          />
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <StatCard 
            icon={<Person fontSize="large" />} 
            title="Regular Users" 
            value={users_by_role.user || 0}
            color="success"
          />
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <StatCard 
            icon={<Security fontSize="large" />} 
            title="Testers" 
            value={users_by_role.tester || 0}
            color="info"
          />
        </Grid>
        
        <Grid item xs={12} md={6}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                User Role Distribution
              </Typography>
              <Box sx={{ height: 300, display: 'flex', justifyContent: 'center' }}>
                <Pie data={chartData} options={{ maintainAspectRatio: false }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={6}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                User Management Tips
              </Typography>
              <Box component="ul" sx={{ pl: 2 }}>
                <Typography component="li" paragraph>
                  <strong>Admin users</strong> have full access to all features including user management.
                </Typography>
                <Typography component="li" paragraph>
                  <strong>Regular users</strong> can use password manager and scanner but cannot access admin panel.
                </Typography>
                <Typography component="li" paragraph>
                  <strong>Testers</strong> can only use the vulnerability scanner features.
                </Typography>
                <Typography component="li" paragraph>
                  Assign roles carefully based on the principle of least privilege.
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Paper>
  );
};

export default UserStats;
