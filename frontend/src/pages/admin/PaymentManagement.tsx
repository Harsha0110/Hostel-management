import React, { useState, useEffect } from 'react';
import axiosInstance from '../../utils/axios.js';
import {
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Typography,
  Select,
  FormControl,
  InputLabel,
  Container,
  IconButton,
  Tooltip,
  Alert,
  Snackbar,
  useTheme,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import PaymentIcon from '@mui/icons-material/Payment';
import CloseIcon from '@mui/icons-material/Close';
//import axios from 'axios';

interface User {
  _id: string;
  name: string;
  email: string;
  roomNumber: string;
  rentPayments: Array<{
    month: string;
    year: number;
    amount: number;
    paidOn: string;
  }>;
}

const months = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const PaymentManagement: React.FC = () => {
  const theme = useTheme();
  const [users, setUsers] = useState<User[]>([]);
  const [open, setOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<string>('');
  const [payment, setPayment] = useState({
    month: months[new Date().getMonth()],
    year: new Date().getFullYear(),
    amount: '',
  });
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success' as 'success' | 'error'
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await axiosInstance.get('/api/admin/users');
      console.log('Fetched users:', response.data);
      setUsers(response.data);
    } catch (error) {
      console.error('Error fetching users:', error);
      showSnackbar('Error fetching users', 'error');
    }
  };

  const handleAddPayment = async () => {
    try {
      if (!selectedUser || !payment.month || !payment.year || !payment.amount) {
        showSnackbar('Please fill in all fields', 'error');
        return;
      }

      await axiosInstance.post(`/api/admin/users/${selectedUser}/payments`, {
        month: payment.month,
        year: parseInt(payment.year.toString()),
        amount: parseFloat(payment.amount)
      });
      
      setOpen(false);
      setSelectedUser('');
      setPayment({
        month: months[new Date().getMonth()],
        year: new Date().getFullYear(),
        amount: '',
      });
      fetchUsers();
      showSnackbar('Payment added successfully', 'success');
    } catch (error: any) {
      console.error('Error adding payment:', error);
      showSnackbar(error.response?.data?.message || 'Error adding payment', 'error');
    }
  };

  const showSnackbar = (message: string, severity: 'success' | 'error') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Paper 
        elevation={3} 
        sx={{ 
          p: 3,
          borderRadius: 2,
          background: theme.palette.background.paper,
        }}
      >
        <Box sx={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          mb: 4 
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <PaymentIcon sx={{ fontSize: 40, color: theme.palette.primary.main }} />
            <Typography variant="h4" component="h1" sx={{ fontWeight: 600 }}>
              Payment Management
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setOpen(true)}
            sx={{
              borderRadius: 2,
              textTransform: 'none',
              px: 3,
              py: 1.5,
              boxShadow: 2,
              '&:hover': {
                boxShadow: 4,
              }
            }}
          >
            Add New Payment
          </Button>
        </Box>

        <TableContainer 
          component={Paper} 
          elevation={2}
          sx={{ 
            borderRadius: 2,
            overflow: 'hidden',
            mb: 3,
          }}
        >
          <Table>
            <TableHead>
              <TableRow sx={{ backgroundColor: theme.palette.primary.main }}>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Student Name</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Room Number</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Month</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Year</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Amount</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Paid On</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {users.map((user) =>
                user.rentPayments.map((payment, index) => (
                  <TableRow 
                    key={`${user._id}-${index}`}
                    sx={{
                      '&:nth-of-type(odd)': {
                        backgroundColor: theme.palette.action.hover,
                      },
                      '&:hover': {
                        backgroundColor: theme.palette.action.selected,
                      },
                    }}
                  >
                    <TableCell>{user.name}</TableCell>
                    <TableCell>{user.roomNumber}</TableCell>
                    <TableCell>{payment.month}</TableCell>
                    <TableCell>{payment.year}</TableCell>
                    <TableCell>
                      <Typography 
                        sx={{ 
                          color: theme.palette.success.main,
                          fontWeight: 'bold' 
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
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {users.length === 0 && (
          <Alert severity="info" sx={{ mt: 2 }}>
            No payment records found.
          </Alert>
        )}
      </Paper>

      <Dialog 
        open={open} 
        onClose={() => setOpen(false)}
        PaperProps={{
          sx: {
            borderRadius: 2,
            minWidth: '400px',
          }
        }}
      >
        <DialogTitle sx={{ 
          pb: 1,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
          <Typography variant="h6">Add New Payment</Typography>
          <IconButton 
            onClick={() => setOpen(false)}
            size="small"
            sx={{ 
              color: theme.palette.grey[500],
              '&:hover': {
                color: theme.palette.error.main,
              }
            }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          <FormControl fullWidth margin="dense" required>
            <InputLabel id="student-select-label">Student</InputLabel>
            <Select
              labelId="student-select-label"
              value={selectedUser}
              onChange={(e) => setSelectedUser(e.target.value)}
              label="Student"
              error={!selectedUser}
            >
              <MenuItem value="">
                <em>Select a student</em>
              </MenuItem>
              {users.map((user) => (
                <MenuItem key={user._id} value={user._id}>
                  {user.name} - Room {user.roomNumber}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl fullWidth margin="dense" required>
            <InputLabel>Month</InputLabel>
            <Select
              value={payment.month}
              onChange={(e) => setPayment({ ...payment, month: e.target.value })}
              label="Month"
            >
              {months.map((month) => (
                <MenuItem key={month} value={month}>
                  {month}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <TextField
            margin="dense"
            label="Year"
            type="number"
            fullWidth
            required
            value={payment.year}
            onChange={(e) =>
              setPayment({ ...payment, year: parseInt(e.target.value) })
            }
            InputProps={{
              inputProps: { min: 2000, max: 2100 }
            }}
          />
          <TextField
            margin="dense"
            label="Amount"
            type="number"
            fullWidth
            required
            value={payment.amount}
            onChange={(e) => setPayment({ ...payment, amount: e.target.value })}
            InputProps={{
              startAdornment: <Typography sx={{ mr: 1 }}>₹</Typography>,
              inputProps: { min: 0 }
            }}
          />
        </DialogContent>
        <DialogActions sx={{ p: 2, pt: 1 }}>
          <Button 
            onClick={() => setOpen(false)}
            sx={{ 
              color: theme.palette.grey[600],
              '&:hover': {
                backgroundColor: theme.palette.grey[100],
              }
            }}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleAddPayment} 
            variant="contained"
            sx={{
              px: 3,
              borderRadius: 1,
              textTransform: 'none',
            }}
          >
            Add Payment
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert 
          onClose={handleCloseSnackbar} 
          severity={snackbar.severity}
          variant="filled"
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default PaymentManagement; 