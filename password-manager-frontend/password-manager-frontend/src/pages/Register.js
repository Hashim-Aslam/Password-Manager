import React from 'react';
import { Box, Container, Typography } from '@mui/material';
import RegisterForm from '../components/Auth/RegisterForm';

const Register = () => {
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
            Create an Account
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Register to secure your passwords and scan for vulnerabilities
          </Typography>
        </Box>
        
        <RegisterForm />
        
        <Box textAlign="center" mt={3}>
          <Typography variant="body2" color="text.secondary">
            &copy; {new Date().getFullYear()} Password Manager & Scanner
          </Typography>
        </Box>
      </Container>
    </Box>
  );
};

export default Register;
