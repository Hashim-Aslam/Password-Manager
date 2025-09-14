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
  Select,
  MenuItem,
  Grid,
  InputAdornment,
  IconButton,
  FormHelperText
} from '@mui/material';
import { Visibility, VisibilityOff } from '@mui/icons-material';

const initialFormState = {
  username: '',
  email: '',
  master_password: '',
  confirmPassword: '',
  role: 'user'
};

const UserForm = ({ 
  open, 
  onClose, 
  onSubmit, 
  user = null,
  title = 'Add New User'
}) => {
  const [formData, setFormData] = useState(initialFormState);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const isEditMode = Boolean(user);

  useEffect(() => {
    if (user) {
      setFormData({
        ...initialFormState,
        username: user.username || '',
        email: user.email || '',
        role: user.role || 'user'
      });
    } else {
      setFormData(initialFormState);
    }
  }, [user, open]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const validate = () => {
    let formErrors = {};
    let isValid = true;

    if (!formData.username.trim()) {
      formErrors.username = 'Username is required';
      isValid = false;
    }
    
    if (!formData.email.trim()) {
      formErrors.email = 'Email is required';
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      formErrors.email = 'Email is invalid';
      isValid = false;
    }
    
    if (!isEditMode) {
      if (!formData.master_password) {
        formErrors.master_password = 'Password is required';
        isValid = false;
      } else if (formData.master_password.length < 8) {
        formErrors.master_password = 'Password must be at least 8 characters';
        isValid = false;
      } else if (!/(?=.*[a-z])/.test(formData.master_password)) {
        formErrors.master_password = 'Password must contain a lowercase letter';
        isValid = false;
      } else if (!/(?=.*[A-Z])/.test(formData.master_password)) {
        formErrors.master_password = 'Password must contain an uppercase letter';
        isValid = false;
      } else if (!/(?=.*\d)/.test(formData.master_password)) {
        formErrors.master_password = 'Password must contain a number';
        isValid = false;
      } else if (!/(?=.*[!@#$%^&*])/.test(formData.master_password)) {
        formErrors.master_password = 'Password must contain a special character';
        isValid = false;
      }

      if (formData.master_password !== formData.confirmPassword) {
        formErrors.confirmPassword = 'Passwords do not match';
        isValid = false;
      }
    }

    setErrors(formErrors);
    return isValid;
  };

  const handleSubmit = () => {
    if (validate()) {
      // Remove confirmPassword from data sent to API
      const { confirmPassword, ...submitData } = formData;
      
      // If editing and no password provided, remove it from the request
      if (isEditMode && !submitData.master_password) {
        delete submitData.master_password;
      }
      
      onSubmit(submitData);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <Grid container spacing={2} sx={{ mt: 1 }}>
          <Grid item xs={12}>
            <TextField
              name="username"
              label="Username"
              fullWidth
              value={formData.username}
              onChange={handleChange}
              error={Boolean(errors.username)}
              helperText={errors.username}
              required
            />
          </Grid>
          
          <Grid item xs={12}>
            <TextField
              name="email"
              label="Email"
              fullWidth
              value={formData.email}
              onChange={handleChange}
              error={Boolean(errors.email)}
              helperText={errors.email}
              required
            />
          </Grid>
          
          {!isEditMode && (
            <>
              <Grid item xs={12}>
                <TextField
                  name="master_password"
                  label="Master Password"
                  fullWidth
                  type={showPassword ? 'text' : 'password'}
                  value={formData.master_password}
                  onChange={handleChange}
                  error={Boolean(errors.master_password)}
                  helperText={errors.master_password}
                  required
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          aria-label="toggle password visibility"
                          onClick={() => setShowPassword(!showPassword)}
                          edge="end"
                        >
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>
              
              <Grid item xs={12}>
                <TextField
                  name="confirmPassword"
                  label="Confirm Password"
                  fullWidth
                  type={showPassword ? 'text' : 'password'}
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  error={Boolean(errors.confirmPassword)}
                  helperText={errors.confirmPassword}
                  required
                />
              </Grid>
            </>
          )}
          
          <Grid item xs={12}>
            <FormControl fullWidth>
              <InputLabel id="role-label">Role</InputLabel>
              <Select
                labelId="role-label"
                name="role"
                value={formData.role}
                label="Role"
                onChange={handleChange}
              >
                <MenuItem value="user">User</MenuItem>
                <MenuItem value="admin">Admin</MenuItem>
                <MenuItem value="tester">Tester</MenuItem>
              </Select>
              <FormHelperText>
                Admin: Full access, User: Regular access, Tester: Scanning only
              </FormHelperText>
            </FormControl>
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button onClick={handleSubmit} variant="contained">
          {isEditMode ? 'Update' : 'Create'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default UserForm;
