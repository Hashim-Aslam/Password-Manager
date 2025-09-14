import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  ListItemSecondaryAction,
  IconButton,
  Chip,
  Divider,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
import {
  Schedule,
  DeleteOutline,
  MoreVert,
  OpenInNew,
  Warning
} from '@mui/icons-material';
import { formatDate } from '../../utils/formatters';

const ScanHistory = ({ scanHistory, onViewScan, onDeleteScan }) => {
  const [selectedScan, setSelectedScan] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const handleDeleteClick = (scan) => {
    setSelectedScan(scan);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (selectedScan) {
      onDeleteScan(selectedScan.id);
      setDeleteDialogOpen(false);
    }
  };

  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h6" gutterBottom>
        Scan History
      </Typography>
      
      {scanHistory.length === 0 ? (
        <Typography variant="body1" color="text.secondary" sx={{ mt: 2 }}>
          No scan history available. Run a scan to see results here.
        </Typography>
      ) : (
        <List>
          {scanHistory.map((scan, index) => (
            <React.Fragment key={scan.id}>
              <ListItem alignItems="flex-start">
                <ListItemIcon>
                  <Schedule />
                </ListItemIcon>
                <ListItemText
                  primary={
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <Typography variant="body1" component="span">
                        {scan.target}
                      </Typography>
                      {scan.report_data.total_vulnerabilities > 0 && (
                        <Chip
                          icon={<Warning />}
                          label={`${scan.report_data.total_vulnerabilities} vulnerabilities`}
                          color="error"
                          size="small"
                          sx={{ ml: 1 }}
                        />
                      )}
                    </Box>
                  }
                  secondary={
                    <React.Fragment>
                      <Typography component="span" variant="body2" color="text.primary">
                        {formatDate(scan.scan_date)}
                      </Typography>
                      {' — '}
                      Open ports: {scan.report_data.open_ports || 0}
                    </React.Fragment>
                  }
                />
                <ListItemSecondaryAction>
                  <IconButton 
                    edge="end" 
                    aria-label="view" 
                    onClick={() => onViewScan(scan.id)}
                    sx={{ mr: 1 }}
                  >
                    <OpenInNew />
                  </IconButton>
                  <IconButton 
                    edge="end" 
                    aria-label="delete" 
                    onClick={() => handleDeleteClick(scan)}
                  >
                    <DeleteOutline />
                  </IconButton>
                </ListItemSecondaryAction>
              </ListItem>
              {index < scanHistory.length - 1 && <Divider variant="inset" component="li" />}
            </React.Fragment>
          ))}
        </List>
      )}
      
      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
      >
        <DialogTitle>Delete Scan Result</DialogTitle>
        <DialogContent>
          Are you sure you want to delete the scan for {selectedScan?.target}?
          This action cannot be undone.
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleConfirmDelete} color="error">Delete</Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
};

export default ScanHistory;
