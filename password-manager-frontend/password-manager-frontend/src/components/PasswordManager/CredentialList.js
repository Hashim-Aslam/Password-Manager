import React, { useState, useContext, useEffect } from 'react';
import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Tooltip,
  Typography,
  TextField,
  InputAdornment,
  TablePagination,
  Button
} from '@mui/material';
import {
  Edit,
  Delete,
  ContentCopy,
  Add,
  Search,
  Visibility,
  VisibilityOff
} from '@mui/icons-material';
import { PasswordContext } from '../../context/PasswordContext';
import CredentialForm from './CredentialForm';
import ConfirmDialog from '../common/ConfirmDialog';
import { formatDate, truncateText, copyToClipboard } from '../../utils/formatters';
import { useSnackbar } from 'notistack';

const CredentialList = () => {
  const { credentials, loading, fetchCredentials, addCredential, updateCredential, deleteCredential } = useContext(PasswordContext);
  const [searchTerm, setSearchTerm] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [selectedCredential, setSelectedCredential] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [credentialToDelete, setCredentialToDelete] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [showPasswords, setShowPasswords] = useState({});
  const { enqueueSnackbar } = useSnackbar();

  useEffect(() => {
    fetchCredentials();
  }, [fetchCredentials]);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleAdd = () => {
    setSelectedCredential(null);
    setFormOpen(true);
  };

  const handleEdit = (credential) => {
    setSelectedCredential(credential);
    setFormOpen(true);
  };

  const handleDelete = (credential) => {
    setCredentialToDelete(credential);
    setConfirmOpen(true);
  };

  const handleFormSubmit = async (formData) => {
    let success;
    
    if (selectedCredential) {
      success = await updateCredential(selectedCredential.id, formData);
    } else {
      success = await addCredential(formData);
    }
    
    if (success) {
      setFormOpen(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (credentialToDelete) {
      const success = await deleteCredential(credentialToDelete.id);
      if (success) {
        setConfirmOpen(false);
        setCredentialToDelete(null);
      }
    }
  };

  const handleCopyPassword = async (password) => {
    if (await copyToClipboard(password)) {
      enqueueSnackbar('Password copied to clipboard', { variant: 'success' });
    } else {
      enqueueSnackbar('Failed to copy password', { variant: 'error' });
    }
  };

  const handleCopyUsername = async (username) => {
    if (await copyToClipboard(username)) {
      enqueueSnackbar('Username copied to clipboard', { variant: 'success' });
    } else {
      enqueueSnackbar('Failed to copy username', { variant: 'error' });
    }
  };

  const togglePasswordVisibility = (id) => {
    setShowPasswords({
      ...showPasswords,
      [id]: !showPasswords[id]
    });
  };

  const filteredCredentials = credentials.filter(cred => 
    cred.site_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    cred.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (cred.url && cred.url.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <Box>
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h5" component="h2">
          Stored Credentials
        </Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={handleAdd}
        >
          Add New
        </Button>
      </Box>

      <TextField
        fullWidth
        variant="outlined"
        placeholder="Search credentials..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        sx={{ mb: 3 }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <Search />
            </InputAdornment>
          ),
        }}
      />

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Site</TableCell>
              <TableCell>Username</TableCell>
              <TableCell>Password</TableCell>
              <TableCell>Last Updated</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={5} align="center">Loading...</TableCell>
              </TableRow>
            ) : filteredCredentials.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} align="center">No credentials found</TableCell>
              </TableRow>
            ) : (
              filteredCredentials
                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                .map((credential) => (
                  <TableRow key={credential.id}>
                    <TableCell>
                      <Typography variant="body2" fontWeight="bold">
                        {credential.site_name}
                      </Typography>
                      {credential.url && (
                        <Typography variant="caption" component="div" color="text.secondary">
                          {truncateText(credential.url, 30)}
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {credential.username}
                        <Tooltip title="Copy username">
                          <IconButton 
                            size="small" 
                            onClick={() => handleCopyUsername(credential.username)}
                          >
                            <ContentCopy fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {showPasswords[credential.id] ? credential.password : '••••••••'}
                        <Tooltip title={showPasswords[credential.id] ? "Hide password" : "Show password"}>
                          <IconButton 
                            size="small" 
                            onClick={() => togglePasswordVisibility(credential.id)}
                          >
                            {showPasswords[credential.id] ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Copy password">
                          <IconButton 
                            size="small" 
                            onClick={() => handleCopyPassword(credential.password)}
                          >
                            <ContentCopy fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </TableCell>
                    <TableCell>{formatDate(credential.updated_at)}</TableCell>
                    <TableCell align="right">
                      <Tooltip title="Edit">
                        <IconButton onClick={() => handleEdit(credential)}>
                          <Edit />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton onClick={() => handleDelete(credential)}>
                          <Delete />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))
            )}
          </TableBody>
        </Table>
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={filteredCredentials.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </TableContainer>

      <CredentialForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={handleFormSubmit}
        credential={selectedCredential}
        title={selectedCredential ? 'Edit Credential' : 'Add New Credential'}
      />

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Delete Credential"
        content={`Are you sure you want to delete the credential for ${credentialToDelete?.site_name}?`}
      />
    </Box>
  );
};

export default CredentialList;
