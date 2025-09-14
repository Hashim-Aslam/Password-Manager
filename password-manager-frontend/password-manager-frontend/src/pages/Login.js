import React from 'react';
import { Box, Container, Paper, Typography, Link } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import LoginForm from '../components/Auth/LoginForm';

const Login = () => {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#f5f5f5',
        padding: 3
      }}
    >
      <Container maxWidth="sm">
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Typography variant="h4" component="h1" gutterBottom>
            Password Manager & Scanner
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Secure your passwords and scan for vulnerabilities
          </Typography>
        </Box>
        
        <LoginForm />
        
        <Box textAlign="center" mt={3}>
          <Typography variant="body2" color="text.secondary">
            &copy; {new Date().getFullYear()} Password Manager & Scanner
          </Typography>
        </Box>
      </Container>
    </Box>
  );
};

export default Login;
