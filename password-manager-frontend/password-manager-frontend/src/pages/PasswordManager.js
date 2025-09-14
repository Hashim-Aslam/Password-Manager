import React, { useContext } from 'react';
import { Box, Container } from '@mui/material';
import { PasswordProvider } from '../context/PasswordContext';
import CredentialList from '../components/PasswordManager/CredentialList';

const PasswordManager = () => {
  return (
    <PasswordProvider>
      <Box>
        <CredentialList />
      </Box>
    </PasswordProvider>
  );
};

export default PasswordManager;
