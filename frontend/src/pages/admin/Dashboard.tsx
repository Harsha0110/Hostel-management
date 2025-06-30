import React from 'react';
import { Routes, Route, useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.tsx';
import {
  Box,
  ListItem,
  ListItemIcon,
  ListItemText,
  List,
  Divider,
  Paper,
  Typography,
  Button,
} from '@mui/material';
import {
 
  Restaurant as RestaurantIcon,
  Payment as PaymentIcon,
  Logout as LogoutIcon,
  Dashboard as DashboardIcon,
} from '@mui/icons-material';
import { useTheme } from '@mui/material/styles';

// Admin components
import UserManagement from './UserManagement.tsx';
import MenuManagement from './MenuManagement.tsx';
import PaymentManagement from './PaymentManagement.tsx';

const Dashboard: React.FC = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const theme = useTheme();

  const menuItems = [
    { text: 'Dashboard', icon: <DashboardIcon />, path: '/admin' },
    { text: 'Menu', icon: <RestaurantIcon />, path: '/admin/menu' },
    { text: 'Payments', icon: <PaymentIcon />, path: '/admin/payments' },
  ];

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <Paper
        elevation={0}
        sx={{
          width: 220,
          borderRight: `1px solid ${theme.palette.divider}`,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <Box sx={{ p: 2, borderBottom: `1px solid ${theme.palette.divider}` }}>
          <Typography variant="h6" fontWeight={600} color="primary">
            CampusHaven
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Admin Dashboard
          </Typography>
        </Box>
        <List sx={{ flex: 1, pt: 1 }}>
          {menuItems.map((item) => (
            <ListItem
              key={item.text}
              component="div"
              sx={{
                borderRadius: 1
                ,
                //mb: 0.1,
                '&:hover': {
                  backgroundColor: theme.palette.primary.light,
                  '& .MuiListItemIcon-root, & .MuiTypography-root': {
                    color: theme.palette.primary.main,
                  },
                },
              }}
            >
              <Button
                onClick={() => navigate(item.path)}
                sx={{
                  width: '100%',
                  justifyContent: 'flex-start',
                  textTransform: 'none',
                  py: 1,
                }}
              >
                <ListItemIcon sx={{ minWidth: 40 }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText 
                  primary={item.text} 
                  primaryTypographyProps={{
                    fontSize: '0.875rem',
                    fontWeight: 500
                  }}
                />
              </Button>
            </ListItem>
          ))}
        </List>
        <Divider />
        <List>
          <ListItem
            component="div"
            sx={{
              borderRadius: 1,
              mx: 1,
              mb: 1,
            }}
          >
            <Button
              onClick={() => {
                logout();
                navigate('/login');
              }}
              sx={{
                width: '100%',
                justifyContent: 'flex-start',
                textTransform: 'none',
                py: 1,
                '&:hover': {
                  backgroundColor: theme.palette.error.light,
                  color: theme.palette.error.main,
                  '& .MuiListItemIcon-root': {
                    color: theme.palette.error.main,
                  },
                },
              }}
            >
              <ListItemIcon sx={{ minWidth: 40 }}>
                <LogoutIcon />
              </ListItemIcon>
              <ListItemText 
                primary="Logout" 
                primaryTypographyProps={{
                  fontSize: '0.875rem',
                  fontWeight: 500
                }}
              />
            </Button>
          </ListItem>
        </List>
      </Paper>

      {/* Main Content */}
      <Box sx={{ flex: 1, overflow: 'auto', bgcolor: theme.palette.grey[50] }}>
        <Routes>
          <Route index element={<UserManagement />} />
          <Route path="menu" element={<MenuManagement />} />
          <Route path="payments" element={<PaymentManagement />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </Box>
    </Box>
  );
};

export default Dashboard;