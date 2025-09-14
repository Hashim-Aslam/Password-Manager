import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  FormControl,
  InputLabel,
  OutlinedInput,
  InputAdornment,
  IconButton,
  Slider,
  FormGroup,
  FormControlLabel,
  Switch,
  Grid,
  Typography,
  Box,
  Tooltip
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  Refresh,
  ContentCopy
} from '@mui/icons-material';
import { useSnackbar } from 'notistack';
import passwordService from '../../services/passwordService';
import { copyToClipboard } from '../../utils/formatters';

const initialFormState = {
  site_name: '',
  url: '',
  username: '',
  password: '',
  notes: ''
};

const CredentialForm = ({ 
  open, 
  onClose, 
  onSubmit, 
  credential = null,
  title = 'Add New Credential'
}) => {
  const [formData, setFormData] = useState(initialFormState);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [generatorOpen, setGeneratorOpen] = useState(false);
  const { enqueueSnackbar } = useSnackbar();
  
  // Password generator state
  const [passwordLength, setPasswordLength] = useState(16);
  const [includeUppercase, setIncludeUppercase] = useState(true);
  const [includeLowercase, setIncludeLowercase] = useState(true);
  const [includeNumbers, setIncludeNumbers] = useState(true);
  const [includeSymbols, setIncludeSymbols] = useState(true);
  
  useEffect(() => {
    if (credential) {
      setFormData({
        site_name: credential.site_name || '',
        url: credential.url || '',
        username: credential.username || '',
        password: credential.password || '',
        notes: credential.notes || ''
      });
    } else {
      setFormData(initialFormState);
    }
  }, [credential, open]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleGeneratePassword = async () => {
    try {
      const options = {
        length: passwordLength,
        include_uppercase: includeUppercase,
        include_lowercase: includeLowercase,
        include_numbers: includeNumbers,
        include_symbols: includeSymbols
      };
      
      const response = await passwordService.generatePassword(options);
      
      setFormData({
        ...formData,
        password: response.password
      });
      
      enqueueSnackbar('Password generated successfully', { variant: 'success' });
    } catch (error) {
      console.error('Error generating password:', error);
      enqueueSnackbar('Failed to generate password', { variant: 'error' });
    }
  };

  const handleCopyPassword = async () => {
    if (await copyToClipboard(formData.password)) {
      enqueueSnackbar('Password copied to clipboard', { variant: 'success' });
    } else {
      enqueueSnackbar('Failed to copy password', { variant: 'error' });
    }
  };

  const validate = () => {
    let formErrors = {};
    let isValid = true;

    if (!formData.site_name.trim()) {
      formErrors.site_name = 'Site name is required';
      isValid = false;
    }
    
    if (!formData.username.trim()) {
      formErrors.username = 'Username is required';
      isValid = false;
    }
    
    if (!formData.password) {
      formErrors.password = 'Password is required';
      isValid = false;
    }

    setErrors(formErrors);
    return isValid;
  };

  const handleSubmit = () => {
    if (validate()) {
      onSubmit(formData);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <Grid container spacing={2} sx={{ mt: 1 }}>
          <Grid item xs={12}>
            <TextField
              name="site_name"
              label="Site Name"
              fullWidth
              value={formData.site_name}
              onChange={handleChange}
              error={Boolean(errors.site_name)}
              helperText={errors.site_name}
              required
            />
          </Grid>
          
          <Grid item xs={12}>
            <TextField
              name="url"
              label="URL"
              fullWidth
              value={formData.url}
              onChange={handleChange}
              placeholder="https://example.com"
            />
          </Grid>
          
          <Grid item xs={12}>
            <TextField
              name="username"
              label="Username or Email"
              fullWidth
              value={formData.username}
              onChange={handleChange}
              error={Boolean(errors.username)}
              helperText={errors.username}
              required
            />
          </Grid>
          
          <Grid item xs={12}>
            <FormControl fullWidth variant="outlined" error={Boolean(errors.password)}>
              <InputLabel htmlFor="password">Password *</InputLabel>
              <OutlinedInput
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                value={formData.password}
                onChange={handleChange}
                endAdornment={
                  <InputAdornment position="end">
                    <Tooltip title="Show/Hide Password">
                      <IconButton
                        aria-label="toggle password visibility"
                        onClick={() => setShowPassword(!showPassword)}
                        edge="end"
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Copy Password">
                      <IconButton
                        aria-label="copy password"
                        onClick={handleCopyPassword}
                        edge="end"
                      >
                        <ContentCopy />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Generate Password">
                      <IconButton
                        aria-label="generate password"
                        onClick={() => setGeneratorOpen(!generatorOpen)}
                        edge="end"
                      >
                        <Refresh />
                      </IconButton>
                    </Tooltip>
                  </InputAdornment>
                }
                label="Password"
              />
              {errors.password && (
                <Typography variant="caption" color="error">
                  {errors.password}
                </Typography>
              )}
            </FormControl>
          </Grid>
          
          {generatorOpen && (
            <Grid item xs={12}>
              <Box sx={{ p: 2, border: '1px solid #e0e0e0', borderRadius: 1, mt: 1 }}>
                <Typography gutterBottom>Password Generator</Typography>
                
                <Typography gutterBottom>
                  Length: {passwordLength}
                </Typography>
                <Slider
                  value={passwordLength}
                  onChange={(e, newValue) => setPasswordLength(newValue)}
                  min={8}
                  max={32}
                  step={1}
                  valueLabelDisplay="auto"
                />
                
                <FormGroup>
                  <FormControlLabel
                    control={
                      <Switch 
                        checked={includeUppercase}
                        onChange={() => setIncludeUppercase(!includeUppercase)}
                      />
                    }
                    label="Uppercase Letters (A-Z)"
                  />
                  <FormControlLabel
                    control={
                      <Switch 
                        checked={includeLowercase}
                        onChange={() => setIncludeLowercase(!includeLowercase)}
                      />
                    }
                    label="Lowercase Letters (a-z)"
                  />
                  <FormControlLabel
                    control={
                      <Switch 
                        checked={includeNumbers}
                        onChange={() => setIncludeNumbers(!includeNumbers)}
                      />
                    }
                    label="Numbers (0-9)"
                  />
                  <FormControlLabel
                    control={
                      <Switch 
                        checked={includeSymbols}
                        onChange={() => setIncludeSymbols(!includeSymbols)}
                      />
                    }
                    label="Symbols (!@#$%^&*)"
                  />
                </FormGroup>
                
                <Button 
                  variant="outlined" 
                  onClick={handleGeneratePassword} 
                  startIcon={<Refresh />}
                  sx={{ mt: 2 }}
                  disabled={!includeUppercase && !includeLowercase && !includeNumbers && !includeSymbols}
                >
                  Generate Password
                </Button>
              </Box>
            </Grid>
          )}
          
          <Grid item xs={12}>
            <TextField
              name="notes"
              label="Notes"
              fullWidth
              multiline
              rows={3}
              value={formData.notes}
              onChange={handleChange}
            />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button onClick={handleSubmit} variant="contained">
          {credential ? 'Update' : 'Save'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default CredentialForm;
