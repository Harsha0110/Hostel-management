import React, { useState, useEffect } from 'react';
import axiosInstance from '../../utils/axios';
import { useAuth } from '../../context/AuthContext.tsx';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
  MenuItem,
  useTheme,
  LinearProgress,
  Avatar,
  Snackbar,
  Alert,
  Chip,
  InputAdornment,
} from '@mui/material';
import {
  Add as AddIcon,
  Close as CloseIcon,
  Person as PersonIcon,
  Email as EmailIcon,
  Home as HomeIcon,
  Hotel as HotelIcon,
  CalendarToday as CalendarIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  ArrowBack as ArrowBackIcon,
} from '@mui/icons-material';

interface User {
  _id: string;
  name: string;
  email: string;
  roomNumber: string;
  roomType: string;
  joiningDate: string;
}

const roomTypes = ['1-sharing', '2-sharing', '3-sharing', '4-sharing'];

const ROOM_PRICES = {
  '1-sharing': 10000,
  '2-sharing': 8500,
  '3-sharing': 7000,
  '4-sharing': 5500
};

const UserDetails: React.FC = () => {
  const theme = useTheme();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success' as 'success' | 'error'
  });
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    password: '',
    roomNumber: '',
    roomType: '1-sharing',
    joiningDate: new Date().toISOString().split('T')[0],
  });
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);

  useEffect(() => {
    let mounted = true;

    const initializeFetch = async () => {
      await new Promise(resolve => setTimeout(resolve, 100));

      if (mounted && isAuthenticated) {
        try {
          const response = await axiosInstance.get('/api/admin/users');
          if (mounted) {
            setUsers(response.data);
          }
        } catch (error) {
          console.error('Error fetching users:', error);
          showSnackbar('Error fetching users', 'error');
        } finally {
          if (mounted) {
            setLoading(false);
          }
        }
      }
    };

    initializeFetch();

    return () => {
      mounted = false;
    };
  }, [isAuthenticated]);

  const handleAddUser = async () => {
    try {
      await axiosInstance.post('/api/admin/users', {
        ...newUser,
        role: 'user',
        joiningDate: newUser.joiningDate,
      });
      setOpen(false);
      setNewUser({
        name: '',
        email: '',
        password: '',
        roomNumber: '',
        roomType: '1-sharing',
        joiningDate: new Date().toISOString().split('T')[0],
      });
      await fetchUsers();
      showSnackbar('Student added successfully', 'success');
    } catch (error: any) {
      console.error('Error adding user:', error);
      showSnackbar(error.response?.data?.message || 'Error adding user', 'error');
    }
  };

  const handleEditUser = async () => {
    if (!editingUser) return;
    try {
      await axiosInstance.put(`/api/admin/users/${editingUser._id}`, {
        name: editingUser.name,
        email: editingUser.email,
        roomNumber: editingUser.roomNumber,
        roomType: editingUser.roomType,
        joiningDate: editingUser.joiningDate,
      });
      setEditingUser(null);
      await fetchUsers();
      showSnackbar('Student updated successfully', 'success');
    } catch (error: any) {
      console.error('Error updating user:', error);
      showSnackbar(error.response?.data?.message || 'Error updating user', 'error');
    }
  };

  const handleDeleteUser = async () => {
    if (!userToDelete) return;
    try {
      await axiosInstance.delete(`/api/admin/users/${userToDelete._id}`);
      setUserToDelete(null);
      setDeleteConfirmOpen(false);
      await fetchUsers();
      showSnackbar('Student deleted successfully', 'success');
    } catch (error: any) {
      console.error('Error deleting user:', error);
      showSnackbar(error.response?.data?.message || 'Error deleting user', 'error');
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await axiosInstance.get('/api/admin/users');
      setUsers(response.data);
    } catch (error) {
      console.error('Error fetching users:', error);
      showSnackbar('Error fetching users', 'error');
    }
  };

  const showSnackbar = (message: string, severity: 'success' | 'error') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  if (loading) return <LinearProgress />;

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Paper elevation={0} sx={{ p: 3, borderRadius: 2, border: `1px solid ${theme.palette.divider}` }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Button
              startIcon={<ArrowBackIcon />}
              onClick={() => navigate('/admin')}
              sx={{ mr: 2 }}
            >
              Back to Dashboard
            </Button>
            <PersonIcon sx={{ fontSize: 30, color: theme.palette.primary.main }} />
            <Typography variant="h4" fontWeight={600}>Student Management</Typography>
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
              '&:hover': { boxShadow: 4 } 
            }}
          >
            Add New Student
          </Button>
        </Box>

        <TableContainer sx={{ borderRadius: 2, overflow: 'hidden' }}>
          <Table>
            <TableHead>
              <TableRow sx={{ backgroundColor: theme.palette.primary.main }}>
                <TableCell sx={{ color: 'white', fontWeight: 600 }}>Name</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 600 }}>Email</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 600 }}>Room Number</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 600 }}>Room Type</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 600 }}>Joining Date</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 600 }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {users.map((user) => (
                <TableRow key={user._id}
                  sx={{
                    '&:nth-of-type(odd)': { backgroundColor: theme.palette.action.hover },
                    '&:hover': { backgroundColor: theme.palette.action.selected },
                    transition: 'background-color 0.2s',
                  }}>
                  <TableCell sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Avatar sx={{ bgcolor: theme.palette.primary.main, width: 35, height: 35 }}>
                      {user.name.charAt(0).toUpperCase()}
                    </Avatar>
                    {user.name}
                  </TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>{user.roomNumber}</TableCell>
                  <TableCell>
                    <Chip label={user.roomType} size="small"
                      sx={{
                        backgroundColor: theme.palette.primary.light,
                        color: theme.palette.primary.main,
                        fontWeight: 500,
                      }} />
                  </TableCell>
                  <TableCell>{new Date(user.joiningDate).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <IconButton
                        size="small"
                        onClick={() => setEditingUser(user)}
                        sx={{ 
                          color: theme.palette.primary.main,
                          '&:hover': { backgroundColor: theme.palette.primary.light }
                        }}
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() => {
                          setUserToDelete(user);
                          setDeleteConfirmOpen(true);
                        }}
                        sx={{ 
                          color: theme.palette.error.main,
                          '&:hover': { backgroundColor: theme.palette.error.light }
                        }}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        {users.length === 0 && <Alert severity="info" sx={{ mt: 2 }}>No students found</Alert>}
      </Paper>

      {/* Add User Dialog */}
      <Dialog open={open} onClose={() => setOpen(false)} PaperProps={{ sx: { borderRadius: 2, maxWidth: '500px', width: '100%' } }}>
        <DialogTitle sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: `1px solid ${theme.palette.divider}` }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <PersonIcon color="primary" sx={{ fontSize: 25 }} />
            <Typography variant="h6">Add New Student</Typography>
          </Box>
          <IconButton onClick={() => setOpen(false)} size="small" sx={{ color: theme.palette.grey[500], '&:hover': { color: theme.palette.error.main } }}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{
          pt: 3,
          pb: 2,
          px: 2,
          height: '400px',
          overflowY: 'scroll',
          '&::-webkit-scrollbar': { width: '12px' },
          '&::-webkit-scrollbar-track': { backgroundColor: '#f0f0f0', borderRadius: '8px' },
          '&::-webkit-scrollbar-thumb': {
            backgroundColor: '#888',
            borderRadius: '8px',
            border: '2px solid #f0f0f0',
            '&:hover': { backgroundColor: '#666' },
          },
        }}>
          <Box sx={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            {[
              {
                label: 'Name',
                value: newUser.name,
                icon: <PersonIcon color="action" />,
                onChange: (e: any) => setNewUser({ ...newUser, name: e.target.value }),
              },
              {
                label: 'Email',
                type: 'email',
                value: newUser.email,
                icon: <EmailIcon color="action" />,
                onChange: (e: any) => setNewUser({ ...newUser, email: e.target.value }),
              },
              {
                label: 'Password',
                type: 'password',
                value: newUser.password,
                onChange: (e: any) => setNewUser({ ...newUser, password: e.target.value }),
              },
              {
                label: 'Room Number',
                value: newUser.roomNumber,
                icon: <HomeIcon color="action" />,
                onChange: (e: any) => setNewUser({ ...newUser, roomNumber: e.target.value }),
              },
            ].map((field, index) => (
              <TextField
                key={index}
                fullWidth
                label={field.label}
                type={field.type || 'text'}
                value={field.value}
                onChange={field.onChange}
                InputProps={{
                  startAdornment: field.icon ? (
                    <InputAdornment position="start">{field.icon}</InputAdornment>
                  ) : undefined,
                  sx: {
                    backgroundColor: '#fff',
                    color: '#000',
                  },
                }}
              />
            ))}

            <TextField
              select
              fullWidth
              label="Room Type"
              value={newUser.roomType}
              onChange={(e) => setNewUser({ ...newUser, roomType: e.target.value })}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <HotelIcon color="action" />
                  </InputAdornment>
                ),
                sx: {
                  backgroundColor: '#fff',
                  color: '#000',
                },
              }}
            >
              {roomTypes.map((type) => (
                <MenuItem key={type} value={type}>
                  {type} - ₹{ROOM_PRICES[type]} per month
                </MenuItem>
              ))}
            </TextField>

            <TextField
              fullWidth
              label="Joining Date"
              type="date"
              value={newUser.joiningDate}
              onChange={(e) => setNewUser({ ...newUser, joiningDate: e.target.value })}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <CalendarIcon color="action" />
                  </InputAdornment>
                ),
                sx: {
                  backgroundColor: '#fff',
                  color: '#000',
                },
              }}
              InputLabelProps={{ shrink: true }}
            />
          </Box>
        </DialogContent>

        <DialogActions sx={{ p: 2.5, pt: 1.5 }}>
          <Button onClick={() => setOpen(false)} sx={{ color: theme.palette.grey[600], '&:hover': { backgroundColor: theme.palette.grey[100] } }}>
            Cancel
          </Button>
          <Button variant="contained" onClick={handleAddUser} sx={{ px: 3, borderRadius: 1, textTransform: 'none' }}>
            Add Student
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit User Dialog */}
      <Dialog 
        open={!!editingUser} 
        onClose={() => setEditingUser(null)}
        PaperProps={{ sx: { borderRadius: 2, maxWidth: '500px', width: '100%' } }}
      >
        <DialogTitle sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: `1px solid ${theme.palette.divider}` }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <EditIcon color="primary" sx={{ fontSize: 25 }} />
            <Typography variant="h6">Edit Student</Typography>
          </Box>
          <IconButton onClick={() => setEditingUser(null)} size="small" sx={{ color: theme.palette.grey[500], '&:hover': { color: theme.palette.error.main } }}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ pt: 3, pb: 2, px: 2 }}>
          {editingUser && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
              <TextField
                label="Name"
                value={editingUser.name}
                onChange={(e) => setEditingUser({ ...editingUser, name: e.target.value })}
                fullWidth
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PersonIcon color="action" />
                    </InputAdornment>
                  ),
                }}
              />
              <TextField
                label="Email"
                value={editingUser.email}
                onChange={(e) => setEditingUser({ ...editingUser, email: e.target.value })}
                fullWidth
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <EmailIcon color="action" />
                    </InputAdornment>
                  ),
                }}
              />
              <TextField
                label="Room Number"
                value={editingUser.roomNumber}
                onChange={(e) => setEditingUser({ ...editingUser, roomNumber: e.target.value })}
                fullWidth
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <HomeIcon color="action" />
                    </InputAdornment>
                  ),
                }}
              />
              <TextField
                select
                label="Room Type"
                value={editingUser.roomType}
                onChange={(e) => setEditingUser({ ...editingUser, roomType: e.target.value })}
                fullWidth
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <HotelIcon color="action" />
                    </InputAdornment>
                  ),
                }}
              >
                {roomTypes.map((type) => (
                  <MenuItem key={type} value={type}>
                    {type} - ₹{ROOM_PRICES[type]} per month
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                type="date"
                label="Joining Date"
                value={editingUser.joiningDate.split('T')[0]}
                onChange={(e) => setEditingUser({ ...editingUser, joiningDate: e.target.value })}
                fullWidth
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <CalendarIcon color="action" />
                    </InputAdornment>
                  ),
                }}
              />
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2, borderTop: `1px solid ${theme.palette.divider}` }}>
          <Button onClick={() => setEditingUser(null)} sx={{ color: theme.palette.grey[600] }}>
            Cancel
          </Button>
          <Button onClick={handleEditUser} variant="contained" sx={{ px: 3 }}>
            Save Changes
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteConfirmOpen}
        onClose={() => {
          setDeleteConfirmOpen(false);
          setUserToDelete(null);
        }}
        PaperProps={{ sx: { borderRadius: 2 } }}
      >
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete {userToDelete?.name}? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button 
            onClick={() => {
              setDeleteConfirmOpen(false);
              setUserToDelete(null);
            }}
            sx={{ color: theme.palette.grey[600] }}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleDeleteUser}
            variant="contained"
            color="error"
            sx={{ px: 3 }}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} variant="filled" sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default UserDetails; 