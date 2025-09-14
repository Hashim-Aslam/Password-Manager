import React, { useContext, useState, useEffect } from 'react';
import { 
  Box, 
  Paper, 
  Typography, 
  Grid, 
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Chip,
  Tooltip
} from '@mui/material';
import {
  ErrorOutline,
  CheckCircleOutline,
  InfoOutlined,
  UpdateOutlined
} from '@mui/icons-material';
import { PasswordContext } from '../../context/PasswordContext';
import { formatDate } from '../../utils/formatters';

const PasswordStatistics = () => {
  const { credentials } = useContext(PasswordContext);
  const [stats, setStats] = useState({
    total: 0,
    weak: 0,
    strong: 0,
    reused: 0,
    old: 0,
    recent: 0
  });

  useEffect(() => {
    if (credentials.length > 0) {
      // Count total passwords
      const total = credentials.length;
      
      // Count weak passwords (less than 12 chars or no special chars)
      const weak = credentials.filter(cred => {
        const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(cred.password);
        return cred.password.length < 12 || !hasSpecialChar;
      }).length;
      
      // Count strong passwords
      const strong = total - weak;
      
      // Count reused passwords
      const passwordCounts = {};
      credentials.forEach(cred => {
        passwordCounts[cred.password] = (passwordCounts[cred.password] || 0) + 1;
      });
      const reused = Object.values(passwordCounts).filter(count => count > 1).reduce((acc, curr) => acc + curr, 0);
      
      // Count old passwords (older than 90 days)
      const ninetyDaysAgo = new Date();
      ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
      
      const old = credentials.filter(cred => {
        const updatedDate = new Date(cred.updated_at);
        return updatedDate < ninetyDaysAgo;
      }).length;
      
      // Count recently updated passwords (last 30 days)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      
      const recent = credentials.filter(cred => {
        const updatedDate = new Date(cred.updated_at);
        return updatedDate >= thirtyDaysAgo;
      }).length;
      
      setStats({
        total,
        weak,
        strong,
        reused,
        old,
        recent
      });
    } else {
      setStats({
        total: 0,
        weak: 0,
        strong: 0,
        reused: 0,
        old: 0,
        recent: 0
      });
    }
  }, [credentials]);

  // Find recently updated credentials (last 5)
  const recentlyUpdated = [...credentials]
    .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at))
    .slice(0, 5);

  return (
    <Paper sx={{ p: 3, height: '100%' }}>
      <Typography variant="h6" gutterBottom>
        Password Health
      </Typography>
      
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={6} sm={4}>
          <Box textAlign="center">
            <Typography variant="h4">{stats.total}</Typography>
            <Typography variant="body2" color="text.secondary">Total Passwords</Typography>
          </Box>
        </Grid>
        
        <Grid item xs={6} sm={4}>
          <Box textAlign="center">
            <Typography variant="h4" color={stats.weak > 0 ? 'error.main' : 'text.primary'}>
              {stats.weak}
            </Typography>
            <Typography variant="body2" color="text.secondary">Weak Passwords</Typography>
          </Box>
        </Grid>
        
        <Grid item xs={6} sm={4}>
          <Box textAlign="center">
            <Typography variant="h4" color="success.main">{stats.strong}</Typography>
            <Typography variant="body2" color="text.secondary">Strong Passwords</Typography>
          </Box>
        </Grid>
        
        <Grid item xs={6} sm={4}>
          <Box textAlign="center">
            <Typography variant="h4" color={stats.reused > 0 ? 'warning.main' : 'text.primary'}>
              {stats.reused}
            </Typography>
            <Typography variant="body2" color="text.secondary">Reused Passwords</Typography>
          </Box>
        </Grid>
        
        <Grid item xs={6} sm={4}>
          <Box textAlign="center">
            <Typography variant="h4" color={stats.old > 0 ? 'warning.main' : 'text.primary'}>
              {stats.old}
            </Typography>
            <Typography variant="body2" color="text.secondary">Old Passwords (&gt;90 days)</Typography>
          </Box>
        </Grid>
        
        <Grid item xs={6} sm={4}>
          <Box textAlign="center">
            <Typography variant="h4" color="info.main">{stats.recent}</Typography>
            <Typography variant="body2" color="text.secondary">Recently Updated (&lt;30 days)</Typography>
          </Box>
        </Grid>
      </Grid>
      
      <Divider sx={{ my: 2 }} />
      
      <Typography variant="subtitle1" gutterBottom>
        Recently Updated
      </Typography>
      
      <List dense>
        {recentlyUpdated.length > 0 ? (
          recentlyUpdated.map((cred) => (
            <ListItem key={cred.id}>
              <ListItemIcon>
                <UpdateOutlined />
              </ListItemIcon>
              <ListItemText 
                primary={cred.site_name} 
                secondary={`Updated ${formatDate(cred.updated_at)}`} 
              />
              <Tooltip title={cred.password.length >= 12 ? "Strong password" : "Weak password"}>
                <Chip 
                  size="small" 
                  icon={cred.password.length >= 12 ? <CheckCircleOutline /> : <ErrorOutline />}
                  label={cred.password.length >= 12 ? "Strong" : "Weak"}
                  color={cred.password.length >= 12 ? "success" : "error"}
                />
              </Tooltip>
            </ListItem>
          ))
        ) : (
          <ListItem>
            <ListItemIcon>
              <InfoOutlined />
            </ListItemIcon>
            <ListItemText primary="No passwords found" />
          </ListItem>
        )}
      </List>
    </Paper>
  );
};

export default PasswordStatistics;