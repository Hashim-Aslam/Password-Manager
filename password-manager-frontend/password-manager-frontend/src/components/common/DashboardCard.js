import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  IconButton,
  CardActionArea
} from '@mui/material';
import { useNavigate } from 'react-router-dom';

const DashboardCard = ({
  title,
  value,
  description,
  icon,
  color = 'primary',
  path
}) => {
  const navigate = useNavigate();

  const handleClick = () => {
    if (path) {
      navigate(path);
    }
  };

  return (
    <Card sx={{ height: '100%' }}>
      <CardActionArea 
        onClick={handleClick}
        disabled={!path}
        sx={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'stretch' }}
      >
        <CardContent sx={{ flexGrow: 1 }}>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
            <Typography variant="h6" component="div" color="text.secondary">
              {title}
            </Typography>
            <Box 
              sx={{ 
                bgcolor: `${color}.light`, 
                color: `${color}.main`,
                borderRadius: '50%',
                p: 1,
                display: 'flex'
              }}
            >
              {icon}
            </Box>
          </Box>
          <Typography variant="h4" component="div">
            {value}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            {description}
          </Typography>
        </CardContent>
      </CardActionArea>
    </Card>
  );
};

export default DashboardCard;
