import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Paper,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  useTheme,
  Chip,
  IconButton,
  Alert,
  LinearProgress,
  TextField,
  MenuItem,
  Button,
  Tooltip,
  FormGroup,
  FormControlLabel,
  Checkbox,
  Divider,
} from '@mui/material';
import {
  Payment as PaymentIcon,
  ArrowBack as ArrowBackIcon,
  Search as SearchIcon,
  Warning as WarningIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../../utils/axios';

interface Payment {
  _id: string;
  month: string;
  year: number;
  amount: number;
  paidOn: string;
}

interface User {
  _id: string;
  name: string;
  email: string;
  roomNumber: string;
  roomType: string;
  rentPayments: Payment[];
}

const ROOM_PRICES = {
  '1-sharing': 10000,
  '2-sharing': 8500,
  '3-sharing': 7000,
  '4-sharing': 5500
};

const PaymentDetails: React.FC = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [monthFilter, setMonthFilter] = useState('');
  const [yearFilter, setYearFilter] = useState(new Date().getFullYear().toString());
  const [statusFilters, setStatusFilters] = useState({
    paid: true,
    partial: true,
    pending: true,
  });

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await axiosInstance.get('/api/admin/users');
      setUsers(response.data);
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const hasPaymentForMonth = (user: User, month: string, year: string) => {
    return user.rentPayments?.some(
      payment => payment.month === month && payment.year === Number(year)
    );
  };

  const getPaymentForMonth = (user: User, month: string, year: string) => {
    return user.rentPayments?.find(
      payment => payment.month === month && payment.year === Number(year)
    );
  };

  const getPaymentDetails = (user: User, month: string, year: string) => {
    const payment = user.rentPayments?.find(
      payment => payment.month === month && payment.year === Number(year)
    );
    
    const expectedAmount = ROOM_PRICES[user.roomType] || 0;
    const paidAmount = payment?.amount || 0;
    const difference = paidAmount - expectedAmount;
    
    return {
      payment,
      expectedAmount,
      paidAmount,
      dueAmount: difference < 0 ? Math.abs(difference) : 0,
      balanceAmount: difference > 0 ? difference : 0
    };
  };

  const handleStatusFilterChange = (status: 'paid' | 'partial' | 'pending') => {
    setStatusFilters(prev => ({
      ...prev,
      [status]: !prev[status]
    }));
  };

  const filteredUsers = users.filter(user => {
    // First apply month and year filter
    if (monthFilter && yearFilter) {
      const { payment, dueAmount } = getPaymentDetails(user, monthFilter, yearFilter);
      
      // Then apply status filters
      if (!payment && !statusFilters.pending) return false;
      if (payment && dueAmount > 0 && !statusFilters.partial) return false;
      if (payment && dueAmount === 0 && !statusFilters.paid) return false;
      
      return true;
    }
    
    return true;
  });

  if (loading) return <LinearProgress />;

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Paper elevation={0} sx={{ p: 3, borderRadius: 2, border: `1px solid ${theme.palette.divider}` }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
          <IconButton
            onClick={() => navigate('/admin')}
            sx={{ color: theme.palette.primary.main }}
          >
            <ArrowBackIcon />
          </IconButton>
          <PaymentIcon sx={{ fontSize: 30, color: theme.palette.primary.main }} />
          <Typography variant="h4" fontWeight={600}>Payment Details</Typography>
        </Box>

        {/* Filters */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="subtitle1" sx={{ mb: 2 }}>Filters</Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3, alignItems: 'flex-start' }}>
            {/* Date Filters */}
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                select
                label="Month"
                value={monthFilter}
                onChange={(e) => setMonthFilter(e.target.value)}
                sx={{ minWidth: 150 }}
              >
                <MenuItem value="">All Months</MenuItem>
                {months.map((month) => (
                  <MenuItem key={month} value={month}>{month}</MenuItem>
                ))}
              </TextField>
              <TextField
                select
                label="Year"
                value={yearFilter}
                onChange={(e) => setYearFilter(e.target.value)}
                sx={{ minWidth: 150 }}
              >
                <MenuItem value="">All Years</MenuItem>
                {[...Array(5)].map((_, i) => {
                  const year = new Date().getFullYear() - i;
                  return <MenuItem key={year} value={year}>{year}</MenuItem>;
                })}
              </TextField>
            </Box>

            <Divider orientation="vertical" flexItem />

            {/* Status Filters */}
            <FormGroup row sx={{ gap: 2 }}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={statusFilters.paid}
                    onChange={() => handleStatusFilterChange('paid')}
                    sx={{
                      color: theme.palette.success.main,
                      '&.Mui-checked': {
                        color: theme.palette.success.main,
                      },
                    }}
                  />
                }
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography>Paid</Typography>
                    <Chip
                      size="small"
                      label={filteredUsers.filter(user => {
                        const { payment, dueAmount } = monthFilter && yearFilter 
                          ? getPaymentDetails(user, monthFilter, yearFilter)
                          : { payment: null, dueAmount: 0 };
                        return payment && dueAmount === 0;
                      }).length}
                      color="success"
                    />
                  </Box>
                }
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={statusFilters.partial}
                    onChange={() => handleStatusFilterChange('partial')}
                    sx={{
                      color: theme.palette.warning.main,
                      '&.Mui-checked': {
                        color: theme.palette.warning.main,
                      },
                    }}
                  />
                }
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography>Partial</Typography>
                    <Chip
                      size="small"
                      label={filteredUsers.filter(user => {
                        const { payment, dueAmount } = monthFilter && yearFilter 
                          ? getPaymentDetails(user, monthFilter, yearFilter)
                          : { payment: null, dueAmount: 0 };
                        return payment && dueAmount > 0;
                      }).length}
                      color="warning"
                    />
                  </Box>
                }
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={statusFilters.pending}
                    onChange={() => handleStatusFilterChange('pending')}
                    sx={{
                      color: theme.palette.error.main,
                      '&.Mui-checked': {
                        color: theme.palette.error.main,
                      },
                    }}
                  />
                }
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography>Pending</Typography>
                    <Chip
                      size="small"
                      label={filteredUsers.filter(user => {
                        const { payment } = monthFilter && yearFilter 
                          ? getPaymentDetails(user, monthFilter, yearFilter)
                          : { payment: null };
                        return !payment;
                      }).length}
                      color="error"
                    />
                  </Box>
                }
              />
            </FormGroup>
            
        <Box sx={{   mt: 4,mb: 4, p: 2, bgcolor: 'background.paper', borderRadius: 1 }}>
          <Typography variant="h6" sx={{ mb: 2 }}>Payment Summary</Typography>
          <Box sx={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
            <Box>
              <Typography color="text.secondary" variant="body2">Total Students</Typography>
              <Typography variant="h6">{filteredUsers.length}</Typography>
            </Box>
            <Box>
              <Typography color="text.secondary" variant="body2">Fully Paid</Typography>
              <Typography variant="h6" color="success.main">
                {filteredUsers.filter(user => {
                  const { dueAmount, balanceAmount } = monthFilter && yearFilter 
                    ? getPaymentDetails(user, monthFilter, yearFilter)
                    : { dueAmount: ROOM_PRICES[user.roomType] || 0, balanceAmount: 0 };
                  return dueAmount === 0 && balanceAmount === 0;
                }).length}
              </Typography>
            </Box>
            <Box>
              <Typography color="text.secondary" variant="body2">Advance Paid</Typography>
              <Typography variant="h6" color="success.main">
                {filteredUsers.filter(user => {
                  const { balanceAmount } = monthFilter && yearFilter 
                    ? getPaymentDetails(user, monthFilter, yearFilter)
                    : { balanceAmount: 0 };
                  return balanceAmount > 0;
                }).length}
              </Typography>
            </Box>
            <Box>
              <Typography color="text.secondary" variant="body2">Partial Payment</Typography>
              <Typography variant="h6" color="warning.main">
                {filteredUsers.filter(user => {
                  const { payment, dueAmount } = monthFilter && yearFilter 
                    ? getPaymentDetails(user, monthFilter, yearFilter)
                    : { payment: null, dueAmount: ROOM_PRICES[user.roomType] || 0 };
                  return payment && dueAmount > 0;
                }).length}
              </Typography>
            </Box>
            <Box>
              <Typography color="text.secondary" variant="body2">Pending</Typography>
              <Typography variant="h6" color="error.main">
                {filteredUsers.filter(user => {
                  const { payment } = monthFilter && yearFilter 
                    ? getPaymentDetails(user, monthFilter, yearFilter)
                    : { payment: null };
                  return !payment;
                }).length}
              </Typography>
            </Box>
            <Box>
              <Typography color="text.secondary" variant="body2">Total Balance Amount</Typography>
              <Typography variant="h6" color="success.main">
                ₹{filteredUsers.reduce((total, user) => {
                  const { balanceAmount } = monthFilter && yearFilter 
                    ? getPaymentDetails(user, monthFilter, yearFilter)
                    : { balanceAmount: 0 };
                  return total + balanceAmount;
                }, 0).toLocaleString()}
              </Typography>
            </Box>
            <Box>
              <Typography color="text.secondary" variant="body2">Total Due Amount</Typography>
              <Typography variant="h6" color="error.main">
                ₹{filteredUsers.reduce((total, user) => {
                  const { dueAmount } = monthFilter && yearFilter 
                    ? getPaymentDetails(user, monthFilter, yearFilter)
                    : { dueAmount: ROOM_PRICES[user.roomType] || 0 };
                  return total + dueAmount;
                }, 0).toLocaleString()}
              </Typography>
          </Box>
        </Box>
        

        <TableContainer sx={{ mt: 4 }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 600 }}>Student Name</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Room Number</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Room Type</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Expected Amount</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Paid Amount</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Due/Balance</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Paid On</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredUsers.map((user) => {
                const { payment, expectedAmount, paidAmount, dueAmount, balanceAmount } = monthFilter && yearFilter 
                  ? getPaymentDetails(user, monthFilter, yearFilter)
                  : { payment: null, expectedAmount: ROOM_PRICES[user.roomType] || 0, paidAmount: 0, dueAmount: ROOM_PRICES[user.roomType] || 0, balanceAmount: 0 };
                
                return (
                  <TableRow
                    key={user._id}
                    sx={{
                      '&:nth-of-type(odd)': {
                        backgroundColor: theme.palette.action.hover,
                      },
                    }}
                  >
                    <TableCell>{user.name}</TableCell>
                    <TableCell>{user.roomNumber}</TableCell>
                    <TableCell>
                      <Chip 
                        label={user.roomType}
                        size="small"
                        color="primary"
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell>₹{expectedAmount.toLocaleString()}</TableCell>
                    <TableCell>₹{paidAmount.toLocaleString()}</TableCell>
                    <TableCell>
                      {dueAmount > 0 ? (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography color="error.main">
                            -₹{dueAmount.toLocaleString()}
                          </Typography>
                          <Tooltip title="Payment due">
                            <WarningIcon 
                              color="error" 
                              sx={{ fontSize: 18 }}
                            />
                          </Tooltip>
                        </Box>
                      ) : balanceAmount > 0 ? (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography color="success.main">
                            +₹{balanceAmount.toLocaleString()}
                          </Typography>
                          <Tooltip title="Advance payment">
                            <Chip 
                              label="ADVANCE"
                              size="small"
                              color="success"
                              sx={{ height: 20 }}
                            />
                          </Tooltip>
                        </Box>
                      ) : (
                        '₹0'
                      )}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={payment ? (dueAmount > 0 ? 'Partial' : balanceAmount > 0 ? 'Advance' : 'Paid') : 'Pending'}
                        color={payment ? (dueAmount > 0 ? 'warning' : balanceAmount > 0 ? 'success' : 'success') : 'error'}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      {payment ? new Date(payment.paidOn).toLocaleDateString() : '-'}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>

        {filteredUsers.length === 0 && (
          <Alert severity="info" sx={{ mt: 2 }}>
            No payment records found for the selected filters
          </Alert>
        )}

        {/* Summary Section */}
            </Box>
          </Box>
        </Box>
      </Paper>
    </Container>
  );
};

export default PaymentDetails; 