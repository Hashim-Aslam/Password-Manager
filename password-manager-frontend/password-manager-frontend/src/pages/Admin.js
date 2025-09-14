import React, { useContext } from 'react';
import { Box, Grid, Paper, Typography, Tabs, Tab } from '@mui/material';
import { AdminProvider, AdminContext } from '../context/AdminContext';
import UserList from '../components/Admin/UserList';
import UserStats from '../components/Admin/UserStats';

const AdminContainer = () => {
  const { users, userStats, loading, createUser, updateUser, deleteUser } = useContext(AdminContext);
  const [tabValue, setTabValue] = React.useState(0);

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        Admin Panel
      </Typography>
      
      <Paper sx={{ mb: 3 }}>
        <Tabs value={tabValue} onChange={handleTabChange} aria-label="admin tabs">
          <Tab label="User Management" id="tab-0" />
          <Tab label="Statistics" id="tab-1" />
        </Tabs>
      </Paper>
      
      <Box role="tabpanel" hidden={tabValue !== 0}>
        {tabValue === 0 && (
          <UserList 
            users={users} 
            loading={loading} 
            onCreateUser={createUser} 
            onUpdateUser={updateUser} 
            onDeleteUser={deleteUser} 
          />
        )}
      </Box>
      
      <Box role="tabpanel" hidden={tabValue !== 1}>
        {tabValue === 1 && (
          <UserStats userStats={userStats} loading={loading} />
        )}
      </Box>
    </Box>
  );
};

const Admin = () => {
  return (
    <AdminProvider>
      <AdminContainer />
    </AdminProvider>
  );
};

export default Admin;
