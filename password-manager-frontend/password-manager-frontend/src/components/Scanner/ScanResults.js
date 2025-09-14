import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Collapse,
  IconButton,
  Grid,
  Card,
  CardContent,
  Divider,
  List,
  ListItem,
  ListItemText,
  Button
} from '@mui/material';
import {
  KeyboardArrowDown,
  KeyboardArrowUp,
  Warning,
  Security,
  Schedule,
  CloudDownload
} from '@mui/icons-material';
import { getStatusColor, getSeverityColor, formatDate } from '../../utils/formatters';

// Chart.js imports
import { Chart as ChartJS, ArcElement, Tooltip as ChartTooltip, Legend } from 'chart.js';
import { Pie } from 'react-chartjs-2';

// Register Chart.js components
ChartJS.register(ArcElement, ChartTooltip, Legend);

const ScanResults = ({ scanResult, onDownload }) => {
  const [expandedPort, setExpandedPort] = useState(null);

  if (!scanResult) {
    return null;
  }

  const { target, scan_duration_seconds, open_ports, total_vulnerabilities, vulnerabilities_by_severity, results } = scanResult.report_data;
  
  // Create data for port status chart
  const portStatusData = {
    labels: ['Open', 'Closed', 'Filtered'],
    datasets: [
      {
        data: [
          results.filter(r => r.status === 'open').length,
          results.filter(r => r.status === 'closed').length,
          results.filter(r => r.status === 'filtered').length
        ],
        backgroundColor: [
          '#4caf50', // Green for open
          '#f44336', // Red for closed
          '#ff9800'  // Orange for filtered
        ],
        borderWidth: 1,
      },
    ],
  };

  // Create data for vulnerability severity chart
  const vulnerabilityData = {
    labels: ['Critical', 'High', 'Medium', 'Low'],
    datasets: [
      {
        data: [
          vulnerabilities_by_severity.critical || 0,
          vulnerabilities_by_severity.high || 0,
          vulnerabilities_by_severity.medium || 0,
          vulnerabilities_by_severity.low || 0
        ],
        backgroundColor: [
          '#d32f2f', // Dark red for critical
          '#f44336', // Red for high
          '#ff9800', // Orange for medium
          '#ffeb3b'  // Yellow for low
        ],
        borderWidth: 1,
      },
    ],
  };

  // Handle row expansion
  const handleRowClick = (portNumber) => {
    setExpandedPort(expandedPort === portNumber ? null : portNumber);
  };

  return (
    <Paper sx={{ p: 3, mt: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" component="h2" gutterBottom>
          Scan Results: {target}
        </Typography>
        <Button
          variant="outlined"
          startIcon={<CloudDownload />}
          onClick={onDownload}
        >
          Download Report
        </Button>
      </Box>

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Scan Summary
              </Typography>
              <List dense>
                <ListItem>
                  <ListItemText primary="Target" secondary={target} />
                </ListItem>
                <ListItem>
                  <ListItemText primary="Scan Date" secondary={formatDate(scanResult.scan_date)} />
                </ListItem>
                <ListItem>
                  <ListItemText primary="Duration" secondary={`${scan_duration_seconds} seconds`} />
                </ListItem>
                <ListItem>
                  <ListItemText primary="Open Ports" secondary={open_ports} />
                </ListItem>
                <ListItem>
                  <ListItemText 
                    primary="Vulnerabilities" 
                    secondary={
                      <Typography 
                        variant="body2" 
                        color={total_vulnerabilities > 0 ? "error" : "success.main"}
                        component="span"
                      >
                        {total_vulnerabilities}
                      </Typography>
                    } 
                  />
                </ListItem>
              </List>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="subtitle1" gutterBottom>
                Port Status
              </Typography>
              <Box sx={{ height: 200, display: 'flex', justifyContent: 'center' }}>
                <Pie data={portStatusData} options={{ maintainAspectRatio: false }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="subtitle1" gutterBottom>
                Vulnerabilities
              </Typography>
              <Box sx={{ height: 200, display: 'flex', justifyContent: 'center' }}>
                {total_vulnerabilities > 0 ? (
                  <Pie data={vulnerabilityData} options={{ maintainAspectRatio: false }} />
                ) : (
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                    <Security color="success" sx={{ fontSize: 40, mr: 1 }} />
                    <Typography variant="body1" color="success.main">No vulnerabilities found</Typography>
                  </Box>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Typography variant="h6" gutterBottom>
        Port Scan Results
      </Typography>

      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell width={50}></TableCell>
              <TableCell>Port</TableCell>
              <TableCell>Service</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Banner</TableCell>
              <TableCell>Vulnerabilities</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {results
              .sort((a, b) => a.port - b.port)
              .map((result) => (
                <React.Fragment key={result.port}>
                  <TableRow
                    hover
                    onClick={() => handleRowClick(result.port)}
                    sx={{ 
                      cursor: 'pointer',
                      backgroundColor: result.status === 'open' ? 'rgba(76, 175, 80, 0.1)' : 'inherit'
                    }}
                  >
                    <TableCell>
                      <IconButton
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRowClick(result.port);
                        }}
                      >
                        {expandedPort === result.port ? <KeyboardArrowUp /> : <KeyboardArrowDown />}
                      </IconButton>
                    </TableCell>
                    <TableCell>{result.port}</TableCell>
                    <TableCell>{result.service || 'Unknown'}</TableCell>
                    <TableCell>
                      <Chip 
                        label={result.status} 
                        color={getStatusColor(result.status)} 
                        size="small" 
                      />
                    </TableCell>
                    <TableCell>
                      {result.banner ? (
                        <Typography variant="body2" noWrap sx={{ maxWidth: 250 }}>
                          {result.banner.substring(0, 30)}
                          {result.banner.length > 30 ? '...' : ''}
                        </Typography>
                      ) : (
                        'No banner'
                      )}
                    </TableCell>
                    <TableCell>
                      {result.vulnerabilities.length > 0 ? (
                        <Chip 
                          icon={<Warning />}
                          label={`${result.vulnerabilities.length} found`} 
                          color="error" 
                          size="small" 
                        />
                      ) : (
                        <Chip label="None" color="success" size="small" />
                      )}
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={6}>
                      <Collapse in={expandedPort === result.port} timeout="auto" unmountOnExit>
                        <Box sx={{ margin: 1 }}>
                          <Typography variant="h6" gutterBottom component="div">
                            Details for Port {result.port}
                          </Typography>
                          <Grid container spacing={2}>
                            <Grid item xs={12} md={6}>
                              <Typography variant="subtitle2">Banner Information</Typography>
                              <Paper variant="outlined" sx={{ p: 2, mt: 1, bgcolor: 'grey.100' }}>
                                <Typography variant="body2" component="pre" sx={{ overflowX: 'auto' }}>
                                  {result.banner || 'No banner information available'}
                                </Typography>
                              </Paper>
                            </Grid>
                            
                            <Grid item xs={12} md={6}>
                              <Typography variant="subtitle2">
                                {result.vulnerabilities.length > 0 
                                  ? 'Vulnerabilities' 
                                  : 'No vulnerabilities detected'}
                              </Typography>
                              {result.vulnerabilities.length > 0 && (
                                <List dense>
                                  {result.vulnerabilities.map((vuln, index) => (
                                    <ListItem key={index} alignItems="flex-start">
                                      <ListItemText
                                        primary={
                                          <React.Fragment>
                                            {vuln.description}
                                            <Chip 
                                              label={vuln.severity} 
                                              size="small" 
                                              sx={{ 
                                                ml: 1,
                                                bgcolor: getSeverityColor(vuln.severity),
                                                color: 'white'
                                              }} 
                                            />
                                          </React.Fragment>
                                        }
                                        secondary={
                                          <React.Fragment>
                                            <Typography component="span" variant="body2" color="text.primary">
                                              {vuln.version}
                                            </Typography>
                                            {vuln.reference && (
                                              <Typography component="span" variant="body2" display="block">
                                                <a href={vuln.reference} target="_blank" rel="noopener noreferrer">
                                                  Reference
                                                </a>
                                              </Typography>
                                            )}
                                          </React.Fragment>
                                        }
                                      />
                                    </ListItem>
                                  ))}
                                </List>
                              )}
                            </Grid>
                          </Grid>
                        </Box>
                      </Collapse>
                    </TableCell>
                  </TableRow>
                </React.Fragment>
              ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
};

export default ScanResults;
