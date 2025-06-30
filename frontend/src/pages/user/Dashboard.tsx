import React, { useState, useEffect } from 'react';
import axiosInstance from '../../utils/axios.js';
import {
  Box,
  Container,
  Paper,
  Typography,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  AppBar,
  Toolbar,
  IconButton,
  useTheme,
  Avatar,
  Divider,
  Chip,
  Alert,
  Tooltip,
  Badge,
  LinearProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Select,
  FormControl,
  InputLabel,
  TextareaAutosize,
  Button,
  TextField,
  MenuItem,
} from '@mui/material';
import {
  Logout as LogoutIcon,
  Person as PersonIcon,
  Restaurant as RestaurantIcon,
  Payment as PaymentIcon,
  CalendarToday as CalendarIcon,
  Email as EmailIcon,
  Home as HomeIcon,
  Hotel as HotelIcon,
  Circle as CircleIcon,
  Announcement as AnnouncementIcon,
  Report as ReportIcon,
  Add as AddIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.tsx';
import ComplaintManagement from './ComplaintManagement.tsx';

interface Payment {
  month: string;
  year: number;
  amount: number;
  paidOn: string;
}

interface Menu {
  meals: {
    breakfast: string;
    lunch: string;
    dinner: string;
    snacks?: string;
  };
}

interface Notice {
  _id: string;
  title: string;
  content: string;
  priority: 'low' | 'medium' | 'high';
  createdBy: {
    name: string;
  };
  createdAt: string;
}

const Dashboard: React.FC = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [todayMenu, setTodayMenu] = useState<Menu | null>(null);
  const [loading, setLoading] = useState(true);
  const [notices, setNotices] = useState<Notice[]>([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      await Promise.all([fetchPayments(), fetchTodayMenu(), fetchNotices()]);
    } finally {
      setLoading(false);
    }
  };

  const fetchPayments = async () => {
    try {
      const response = await axiosInstance.get('/api/user/payments');
      setPayments(response.data);
    } catch (error) {
      console.error('Error fetching payments:', error);
    }
  };

  const fetchTodayMenu = async () => {
    try {
      const response = await axiosInstance.get('/api/user/menu/today');
      setTodayMenu(response.data);
    } catch (error) {
      console.error('Error fetching today\'s menu:', error);
    }
  };

  const fetchNotices = async () => {
    try {
      const response = await axiosInstance.get('/api/user/notices');
      setNotices(response.data);
    } catch (error) {
      console.error('Error fetching notices:', error);
    }
  };

  const InfoItem = ({ icon: Icon, label, value }: { icon: any, label: string, value: string | undefined }) => (
    <Box sx={{ 
      display: 'flex', 
      alignItems: 'center', 
      gap: 2,
      p: 1.5,
      borderRadius: 1,
      '&:hover': {
        backgroundColor: theme.palette.action.hover,
      },
    }}>
      <Icon color="primary" />
      <Box>
        <Typography variant="caption" color="text.secondary">
          {label}
        </Typography>
        <Typography>{value || '-'}</Typography>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ 
      minHeight: '100vh', 
      backgroundColor: theme.palette.grey[100],
      pb: 4,
    }}>
      <AppBar 
        position="sticky" 
        elevation={0} 
        sx={{ 
          backgroundColor: 'white',
          borderBottom: `1px solid ${theme.palette.divider}`,
        }}
      >
        <Toolbar>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Badge
              overlap="circular"
              anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
              badgeContent={
                <CircleIcon 
                  sx={{ 
                    fontSize: 12, 
                    color: theme.palette.success.main,
                    backgroundColor: 'white',
                    borderRadius: '50%',
                  }} 
                />
              }
            >
              <Avatar 
                sx={{ 
                  width: 40, 
                  height: 40,
                  bgcolor: theme.palette.primary.main,
                  fontWeight: 600,
                }}
              >
                {user?.name?.charAt(0).toUpperCase()}
              </Avatar>
            </Badge>
            <Box>
              <Typography variant="h6" color="text.primary">
                Welcome back,
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ mt: -0.5 }}>
                {user?.name}
              </Typography>
            </Box>
          </Box>
          <Box sx={{ flexGrow: 1 }} />
          <Tooltip title="Logout">
            <IconButton
              onClick={() => {
                logout();
                navigate('/login');
              }}
              sx={{
                color: theme.palette.grey[700],
                '&:hover': {
                  backgroundColor: theme.palette.error.light,
                  color: theme.palette.error.main,
                },
              }}
            >
              <LogoutIcon />
            </IconButton>
          </Tooltip>
        </Toolbar>
      </AppBar>

      {loading && <LinearProgress />}

      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
          {/* User Info */}
          <Box sx={{ flex: '1 1 400px', minWidth: 0 }}>
            <Paper
              elevation={0}
              sx={{
                p: 3,
                borderRadius: 2,
                height: '100%',
                border: `1px solid ${theme.palette.divider}`,
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: theme.shadows[4],
                },
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                <PersonIcon color="primary" sx={{ fontSize: 24 }} />
                <Typography variant="h6" fontWeight="600">
                  Personal Information
                </Typography>
              </Box>
              <Divider sx={{ mb: 2 }} />
              <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                <InfoItem icon={PersonIcon} label="Name" value={user?.name} />
                <InfoItem icon={EmailIcon} label="Email" value={user?.email} />
                <InfoItem icon={HomeIcon} label="Room Number" value={user?.roomNumber} />
                <InfoItem icon={HotelIcon} label="Room Type" value={user?.roomType} />
                <InfoItem 
                  icon={CalendarIcon} 
                  label="Joining Date" 
                  value={user?.joiningDate && new Date(user.joiningDate).toLocaleDateString()} 
                />
              </Box>
            </Paper>
          </Box>

          {/* Today's Menu */}
          <Box sx={{ flex: '1 1 400px', minWidth: 0 }}>
            <Paper
              elevation={0}
              sx={{
                height: '100%',
                borderRadius: 2,
                border: `1px solid ${theme.palette.divider}`,
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: theme.shadows[4],
                },
                overflow: 'hidden',
              }}
            >
              <Box
                sx={{
                  p: 3,
                  backgroundColor: theme.palette.primary.main,
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 2,
                }}
              >
                <RestaurantIcon />
                <Typography variant="h6" fontWeight="600">
                  Today's Menu
                </Typography>
              </Box>
              <CardContent sx={{ p: 3 }}>
                {todayMenu ? (
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                    {Object.entries(todayMenu.meals).map(([meal, items]) => (
                      meal !== 'snacks' && (
                        <Box key={meal}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                            <Chip 
                              label={meal.charAt(0).toUpperCase() + meal.slice(1)} 
                              color="primary" 
                              size="small"
                              sx={{ 
                                borderRadius: 1,
                                fontWeight: 500,
                              }} 
                            />
                          </Box>
                          <Typography sx={{ 
                            pl: 1,
                            borderLeft: `3px solid ${theme.palette.primary.main}`,
                          }}>
                            {items}
                          </Typography>
                        </Box>
                      )
                    ))}
                    {todayMenu.meals.snacks && (
                      <Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                          <Chip 
                            label="Snacks" 
                            color="primary" 
                            size="small" 
                            sx={{ 
                              borderRadius: 1,
                              fontWeight: 500,
                            }}
                          />
                        </Box>
                        <Typography sx={{ 
                          pl: 1,
                          borderLeft: `3px solid ${theme.palette.primary.main}`,
                        }}>
                          {todayMenu.meals.snacks}
                        </Typography>
                      </Box>
                    )}
                  </Box>
                ) : (
                  <Alert 
                    severity="info" 
                    sx={{ 
                      mt: 2,
                      backgroundColor: theme.palette.info.light,
                      color: theme.palette.info.dark,
                      '& .MuiAlert-icon': {
                        color: theme.palette.info.main,
                      },
                    }}
                  >
                    Menu not available for today
                  </Alert>
                )}
              </CardContent>
            </Paper>
          </Box>

          {/* Payment History */}
          <Box sx={{ width: '100%' }}>
            <Paper
              elevation={0}
              sx={{
                p: 3,
                borderRadius: 2,
                border: `1px solid ${theme.palette.divider}`,
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: theme.shadows[4],
                },
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                <PaymentIcon color="primary" sx={{ fontSize: 24 }} />
                <Typography variant="h6" fontWeight="600">
                  Payment History
                </Typography>
              </Box>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell 
                        sx={{ 
                          backgroundColor: theme.palette.primary.main,
                          color: 'white',
                          fontWeight: 600,
                          borderTopLeftRadius: 8,
                        }}
                      >
                        Month
                      </TableCell>
                      <TableCell 
                        sx={{ 
                          backgroundColor: theme.palette.primary.main,
                          color: 'white',
                          fontWeight: 600,
                        }}
                      >
                        Year
                      </TableCell>
                      <TableCell 
                        sx={{ 
                          backgroundColor: theme.palette.primary.main,
                          color: 'white',
                          fontWeight: 600,
                        }}
                      >
                        Amount
                      </TableCell>
                      <TableCell 
                        sx={{ 
                          backgroundColor: theme.palette.primary.main,
                          color: 'white',
                          fontWeight: 600,
                          borderTopRightRadius: 8,
                        }}
                      >
                        Paid On
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {payments.length > 0 ? (
                      payments.map((payment, index) => (
                        <TableRow
                          key={index}
                          sx={{
                            '&:nth-of-type(odd)': {
                              backgroundColor: theme.palette.action.hover,
                            },
                            '&:hover': {
                              backgroundColor: theme.palette.action.selected,
                            },
                            transition: 'background-color 0.2s',
                          }}
                        >
                          <TableCell>{payment.month}</TableCell>
                          <TableCell>{payment.year}</TableCell>
                          <TableCell>
                            <Typography 
                              sx={{ 
                                color: theme.palette.success.main,
                                fontWeight: 600,
                                display: 'flex',
                                alignItems: 'center',
                                gap: 0.5,
                              }}
                            >
                              ₹{payment.amount.toLocaleString()}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            {new Date(payment.paidOn).toLocaleDateString()}
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={4}>
                          <Alert 
                            severity="info"
                            sx={{ 
                              backgroundColor: theme.palette.info.light,
                              color: theme.palette.info.dark,
                              '& .MuiAlert-icon': {
                                color: theme.palette.info.main,
                              },
                            }}
                          >
                            No payment records found
                          </Alert>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>
          </Box>

          {/* Notice Board */}
          <Box sx={{ flex: '1 1 400px', minWidth: 0 }}>
            <Paper
              elevation={0}
              sx={{
                p: 3,
                borderRadius: 2,
                border: `1px solid ${theme.palette.divider}`,
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: theme.shadows[4],
                },
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                <AnnouncementIcon color="primary" sx={{ fontSize: 24 }} />
                <Typography variant="h6" fontWeight="600">
                  Notice Board
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {notices.map((notice) => (
                  <Paper
                    key={notice._id}
                    elevation={0}
                    sx={{
                      p: 2,
                      border: `1px solid ${theme.palette.divider}`,
                      borderLeft: `4px solid ${
                        notice.priority === 'high'
                          ? theme.palette.error.main
                          : notice.priority === 'medium'
                          ? theme.palette.warning.main
                          : theme.palette.success.main
                      }`,
                      borderRadius: 1,
                    }}
                  >
                    <Typography variant="h6" sx={{ mb: 1 }}>{notice.title}</Typography>
                    <Typography variant="body1" sx={{ mb: 2 }}>{notice.content}</Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Typography variant="caption" color="text.secondary">
                        Posted by {notice.createdBy?.name || 'Admin'}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {new Date(notice.createdAt).toLocaleDateString()}
                      </Typography>
                      <Chip
                        size="small"
                        label={notice.priority}
                        color={
                          notice.priority === 'high'
                            ? 'error'
                            : notice.priority === 'medium'
                            ? 'warning'
                            : 'success'
                        }
                      />
                    </Box>
                  </Paper>
                ))}
                {notices.length === 0 && (
                  <Alert severity="info">No notices available</Alert>
                )}
              </Box>
            </Paper>
          </Box>
        </Box>

        {/* Complaints Section */}
        <Box sx={{ mt: 3 }}>
          <ComplaintManagement />
        </Box>
      </Container>
    </Box>
  );
};

export default Dashboard;