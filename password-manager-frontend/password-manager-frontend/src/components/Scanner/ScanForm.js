import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Grid,
  FormControlLabel,
  Checkbox,
  Chip,
  Divider,
  Slider,
  Alert
} from '@mui/material';
import { Send as SendIcon, Delete as DeleteIcon, Add as AddIcon } from '@mui/icons-material';

const commonPorts = [
  { port: 21, service: 'FTP' },
  { port: 22, service: 'SSH' },
  { port: 23, service: 'Telnet' },
  { port: 25, service: 'SMTP' },
  { port: 53, service: 'DNS' },
  { port: 80, service: 'HTTP' },
  { port: 443, service: 'HTTPS' },
  { port: 3306, service: 'MySQL' },
  { port: 5432, service: 'PostgreSQL' },
  { port: 8080, service: 'HTTP Alt' },
];

const ScanForm = ({ onSubmit, scanning }) => {
  const [target, setTarget] = useState('');
  const [customPort, setCustomPort] = useState('');
  const [customPorts, setCustomPorts] = useState([]);
  const [selectedCommonPorts, setSelectedCommonPorts] = useState(
    commonPorts.map(p => p.port)
  );
  const [timeout, setTimeout] = useState(1.0);
  const [targetError, setTargetError] = useState('');

  const handlePortCheckboxChange = (port) => {
    setSelectedCommonPorts(prev => {
      if (prev.includes(port)) {
        return prev.filter(p => p !== port);
      } else {
        return [...prev, port];
      }
    });
  };

  const handleAddCustomPort = () => {
    if (!customPort) return;
    
    const port = parseInt(customPort, 10);
    if (isNaN(port) || port < 1 || port > 65535) {
      return;
    }
    
    if (!customPorts.includes(port) && !selectedCommonPorts.includes(port)) {
      setCustomPorts([...customPorts, port]);
      setCustomPort('');
    }
  };

  const handleRemoveCustomPort = (port) => {
    setCustomPorts(customPorts.filter(p => p !== port));
  };

  const validateTarget = (value) => {
    // Simple IP or domain validation
    const ipPattern = /^(\d{1,3}\.){3}\d{1,3}$/;
    const domainPattern = /^[a-zA-Z0-9][-a-zA-Z0-9.]*\.[a-zA-Z]{2,}$/;
    
    if (!value) {
      setTargetError('Target is required');
      return false;
    } else if (!ipPattern.test(value) && !domainPattern.test(value)) {
      setTargetError('Invalid IP address or domain name');
      return false;
    } else {
      setTargetError('');
      return true;
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!validateTarget(target)) {
      return;
    }
    
    // Combine selected common ports and custom ports
    const allPorts = [...new Set([...selectedCommonPorts, ...customPorts])];
    
    onSubmit({
      target,
      ports: allPorts,
      timeout
    });
  };

  return (
    <Paper component="form" onSubmit={handleSubmit} sx={{ p: 3 }}>
      <Typography variant="h6" gutterBottom>
        Vulnerability Scanner
      </Typography>
      
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <TextField
            label="Target IP or Domain"
            fullWidth
            value={target}
            onChange={(e) => {
              setTarget(e.target.value);
              if (e.target.value) validateTarget(e.target.value);
            }}
            error={Boolean(targetError)}
            helperText={targetError}
            placeholder="e.g., 192.168.1.1 or example.com"
            required
          />
          <Alert severity="info" sx={{ mt: 1 }}>
            Never scan targets without proper authorization. Only scan your own systems or those you have permission to test.
          </Alert>
        </Grid>
        
        <Grid item xs={12}>
          <Typography gutterBottom>Timeout (seconds): {timeout}</Typography>
          <Slider
            value={timeout}
            onChange={(e, newValue) => setTimeout(newValue)}
            min={0.1}
            max={5}
            step={0.1}
            valueLabelDisplay="auto"
            aria-labelledby="timeout-slider"
          />
        </Grid>
        
        <Grid item xs={12}>
          <Typography gutterBottom>Common Ports</Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {commonPorts.map((portInfo) => (
              <FormControlLabel
                key={portInfo.port}
                control={
                  <Checkbox
                    checked={selectedCommonPorts.includes(portInfo.port)}
                    onChange={() => handlePortCheckboxChange(portInfo.port)}
                  />
                }
                label={`${portInfo.port} (${portInfo.service})`}
              />
            ))}
          </Box>
        </Grid>
        
        <Grid item xs={12}>
          <Divider sx={{ my: 2 }} />
          <Typography gutterBottom>Custom Ports</Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <TextField
              label="Port Number"
              value={customPort}
              onChange={(e) => setCustomPort(e.target.value.replace(/[^0-9]/g, ''))}
              sx={{ mr: 1 }}
              placeholder="1-65535"
            />
            <Button 
              variant="outlined" 
              onClick={handleAddCustomPort}
              startIcon={<AddIcon />}
              disabled={!customPort}
            >
              Add Port
            </Button>
          </Box>
          
          {customPorts.length > 0 && (
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {customPorts.map(port => (
                <Chip
                  key={port}
                  label={port}
                  onDelete={() => handleRemoveCustomPort(port)}
                  color="primary"
                  variant="outlined"
                />
              ))}
            </Box>
          )}
        </Grid>
        
        <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'space-between' }}>
          <Button
            variant="outlined"
            color="error"
            startIcon={<DeleteIcon />}
            onClick={() => {
              setTarget('');
              setCustomPort('');
              setCustomPorts([]);
              setSelectedCommonPorts(commonPorts.map(p => p.port));
              setTimeout(1.0);
            }}
            disabled={scanning}
          >
            Clear
          </Button>
          
          <Button
            type="submit"
            variant="contained"
            color="primary"
            startIcon={<SendIcon />}
            disabled={scanning || !target}
          >
            {scanning ? 'Scanning...' : 'Start Scan'}
          </Button>
        </Grid>
      </Grid>
    </Paper>
  );
};

export default ScanForm;
