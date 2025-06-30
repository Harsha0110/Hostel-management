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
 // InputAdornment,
  AppBar,
  Toolbar,
  Badge,
  Tooltip,
  FormControl,
  InputLabel,
  Select,
  Divider,
} from '@mui/material';
import {
  Add as AddIcon,
 // Close as CloseIcon,
  Person as PersonIcon,
  //Email as EmailIcon,
  //Home as HomeIcon,
  //Hotel as HotelIcon,
  //CalendarToday as CalendarIcon,
  //Edit as EditIcon,
  Delete as DeleteIcon,
  Payment as PaymentIcon,
  Announcement as AnnouncementIcon,
  //PriorityHigh as PriorityHighIcon,
  Logout as LogoutIcon,
  Circle as CircleIcon,
  Report as ReportIcon,
} from '@mui/icons-material';
import { PieChart, Pie, Cell } from 'recharts';

interface User {
  _id: string;
  name: string;
  email: string;
  roomNumber: string;
  roomType: string;
  joiningDate: string;
  paymentStatus: 'paid' | 'pending';
  rentPayments?: {
    month: string;
    year: number;
    amount: number;
    paidOn: string;
  }[];
}

const ROOM_PRICES = {
  '1-sharing': 10000,
  '2-sharing': 8500,
  '3-sharing': 7000,
  '4-sharing': 5500
};

interface Notice {
  _id: string;
  title: string;
  content: string;
  priority: 'low' | 'medium' | 'high';
  createdBy: {
    name: string;
  };
  createdAt: string;
  active: boolean;
}

interface Complaint {
  _id: string;
  title: string;
  description: string;
  status: 'pending' | 'in-progress' | 'resolved';
  category: 'maintenance' | 'food' | 'cleanliness' | 'others';
  adminResponse: string;
  createdAt: string;
  resolvedAt?: string;
  submittedBy: {
    name: string;
    roomNumber: string;
  };
}

//const roomTypes = ['1-sharing', '2-sharing', '3-sharing', '4-sharing'];

const UserManagement: React.FC = () => {
  const theme = useTheme();
  const { isAuthenticated, logout, user } = useAuth();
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
    paymentStatus: 'pending' as 'paid' | 'pending'
  });
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  const [paymentDetailsOpen, setPaymentDetailsOpen] = useState(false);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [noticeDialogOpen, setNoticeDialogOpen] = useState(false);
  const [newNotice, setNewNotice] = useState({
    title: '',
    content: '',
    priority: 'medium' as 'low' | 'medium' | 'high'
  });
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);
  const [responseDialogOpen, setResponseDialogOpen] = useState(false);
  const [adminResponse, setAdminResponse] = useState('');
  const [complaintStatus, setComplaintStatus] = useState<'pending' | 'in-progress' | 'resolved'>('pending');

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

  useEffect(() => {
    fetchNotices();
    fetchComplaints();
  }, []);

  

  const showSnackbar = (message: string, severity: 'success' | 'error') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const fetchNotices = async () => {
    try {
      const response = await axiosInstance.get('/api/admin/notices');
      setNotices(response.data);
    } catch (error) {
      console.error('Error fetching notices:', error);
      showSnackbar('Error fetching notices', 'error');
    }
  };

  const handleAddNotice = async () => {
    try {
      if (!newNotice.title || !newNotice.content) {
        showSnackbar('Please fill in all required fields', 'error');
        return;
      }

      await axiosInstance.post('/api/admin/notices', newNotice);
      setNoticeDialogOpen(false);
      setNewNotice({
        title: '',
        content: '',
        priority: 'medium'
      });
      await fetchNotices();
      showSnackbar('Notice added successfully', 'success');
    } catch (error) {
      console.error('Error adding notice:', error);
      showSnackbar('Error adding notice', 'error');
    }
  };

  const handleDeleteNotice = async (id: string) => {
    try {
      await axiosInstance.delete(`/api/admin/notices/${id}`);
      await fetchNotices();
      showSnackbar('Notice deleted successfully', 'success');
    } catch (error) {
      console.error('Error deleting notice:', error);
      showSnackbar('Error deleting notice', 'error');
    }
  };

  const fetchComplaints = async () => {
    try {
      const response = await axiosInstance.get('/api/admin/complaints');
      setComplaints(response.data);
    } catch (error) {
      console.error('Error fetching complaints:', error);
      showSnackbar('Error fetching complaints', 'error');
    }
  };

  const handleUpdateComplaint = async () => {
    if (!selectedComplaint) return;
    
    try {
      await axiosInstance.put(`/api/admin/complaints/${selectedComplaint._id}`, {
        status: complaintStatus,
        adminResponse,
      });
      setResponseDialogOpen(false);
      setSelectedComplaint(null);
      setAdminResponse('');
      await fetchComplaints();
      showSnackbar('Complaint updated successfully', 'success');
    } catch (error) {
      console.error('Error updating complaint:', error);
      showSnackbar('Error updating complaint', 'error');
    }
  };

  if (loading) return <LinearProgress />;

  // Calculate occupancy
  const totalCapacity = 15; // Total number of students the hostel can hold
  const currentOccupancy = users.length; // Current number of students
  const occupancyData = [
    { name: 'Occupied', value: currentOccupancy },
    { name: 'Available', value: totalCapacity - currentOccupancy },
  ];

  // Calculate payment statistics for current month
  const currentDate = new Date();
  const currentMonth = currentDate.toLocaleString('default', { month: 'long' });
  const currentYear = currentDate.getFullYear();

  const paymentStats = {
    paid: users.filter(user => 
      user.rentPayments?.some(payment => 
        payment.month === currentMonth && 
        Number(payment.year) === currentYear
      )
    ).length,
    pending: users.filter(user => 
      !user.rentPayments?.some(payment => 
        payment.month === currentMonth && 
        Number(payment.year) === currentYear
      )
    ).length
  };

  const paymentData = [
    { name: 'Paid', value: paymentStats.paid },
    { name: 'Pending', value: paymentStats.pending }
  ];

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: theme.palette.grey[100] }}>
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
                Admin Dashboard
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

      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Paper elevation={0} sx={{ p: 3, borderRadius: 2, border: `1px solid ${theme.palette.divider}` }}>
          <Box sx={{ display: 'flex', alignItems: 'center',  }}>
            <PersonIcon sx={{ fontSize: 30, color: theme.palette.primary.main }} />
            <Typography variant="h4" fontWeight={600} sx={{ ml: 2 }}>Student Management</Typography>
          </Box>
          {/* Charts Section */}
          <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap', mt: 3 }}>
            {/* Occupancy Chart */}
            <Box sx={{ flex: 1, minWidth: '300px' }}>
              <Typography align="center" variant="h5" fontWeight={600} sx={{ mb: 2 }}>Occupancy Chart</Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
                <PieChart width={250} height={250}>
                  <Pie
                    data={occupancyData}
                    cx={125}
                    cy={125}
                    innerRadius={45}
                    outerRadius={60}
                    fill="#8884d8"
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {occupancyData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={index === 0 ? '#4caf50' : '#f44336'} />
                    ))}
                  </Pie>
                </PieChart>
                <Box sx={{ minWidth: 200 }}>
                  <Typography variant="h6" sx={{ mb: 1 }}>Summary</Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1}}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Box sx={{ width: 16, height: 16, borderRadius: '50%', bgcolor: '#4caf50' }} />
                      <Typography>Occupied: {currentOccupancy} rooms</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Box sx={{ width: 16, height: 16, borderRadius: '50%', bgcolor: '#f44336'}} />
                      <Typography>Available: {totalCapacity - currentOccupancy} rooms</Typography>
                    </Box>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                      Total Capacity: {totalCapacity} rooms
                    </Typography>
                  </Box>
                </Box>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
                <Button
                  variant="contained"
                  onClick={() => navigate('/admin/user-details')}
                  startIcon={<PersonIcon />}
                  sx={{ 
                    borderRadius: 2,
                    textTransform: 'none',
                    px: 3,
                    py: 1,
                    boxShadow: 2,
                    '&:hover': { boxShadow: 4 }
                  }}
                >
                  More Details
                </Button>
              </Box>
            </Box>

            {/* Payment Status Chart */}
            <Box sx={{ flex: 1, minWidth: '300px' }}>
              <Typography align="center" variant="h5" fontWeight={600} sx={{ mb: 2 }}>Payment Status</Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
                <PieChart width={250} height={250}>
                  <Pie
                    data={paymentData}
                    cx={125}
                    cy={125}
                    innerRadius={45}
                    outerRadius={60}
                    fill="#8884d8"
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {paymentData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={index === 0 ? '#4caf50' : '#ff9800'} />
                    ))}
                  </Pie>
                </PieChart>
                <Box sx={{ minWidth: 200 }}>
                  <Typography variant="h6" sx={{ mb: 1 }}>Summary</Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1}}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Box sx={{ width: 16, height: 16, borderRadius: '50%', bgcolor: '#4caf50' }} />
                      <Typography>Paid: {paymentStats.paid} students</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Box sx={{ width: 16, height: 16, borderRadius: '50%', bgcolor: '#ff9800'}} />
                      <Typography>Pending: {paymentStats.pending} students</Typography>
                    </Box>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                      Total Students: {users.length}
                    </Typography>
                  </Box>
                </Box>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
                <Button
                  variant="contained"
                  onClick={() => navigate('/admin/payment-details')}
                  startIcon={<PaymentIcon />}
                  sx={{ 
                    borderRadius: 2,
                    textTransform: 'none',
                    px: 3,
                    py: 1,
                    boxShadow: 2,
                    '&:hover': { 
                      boxShadow: 4,
                      backgroundColor: theme.palette.primary.dark,
                    }
                  }}
                >
                  View Payment Details
                </Button>
              </Box>
            </Box>
          </Box>

          {/* Notice Board Section */}
          <Box sx={{ mt: 10 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <AnnouncementIcon sx={{ fontSize: 30, color: theme.palette.primary.main }} />
                <Typography variant="h5" fontWeight={600}>Notice Board</Typography>
              </Box>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => setNoticeDialogOpen(true)}
                sx={{
                  borderRadius: 2,
                  textTransform: 'none',
                  px: 3,
                  py: 1.5,
                  boxShadow: 2,
                  '&:hover': { boxShadow: 4 }
                }}
              >
                Add Notice
              </Button>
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
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <Box>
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
                    </Box>
                    <IconButton
                      onClick={() => handleDeleteNotice(notice._id)}
                      size="small"
                      sx={{ color: theme.palette.error.main }}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </Box>
                </Paper>
              ))}
              {notices.length === 0 && (
                <Alert severity="info">No notices available</Alert>
              )}
            </Box>
          </Box>
        </Paper>

        {/* Complaints Management Section */}
        <Paper
          elevation={0}
          sx={{
            p: 3,
            mt: 3,
            borderRadius: 2,
            border: `1px solid ${theme.palette.divider}`,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
            <ReportIcon color="primary" sx={{ fontSize: 24 }} />
            <Typography variant="h5" fontWeight="600">
              Complaints Management
            </Typography>
          </Box>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 600 }}>Student</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Room</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Title</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Category</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Date</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {complaints.map((complaint) => (
                  <TableRow
                    key={complaint._id}
                    sx={{
                      '&:hover': {
                        backgroundColor: theme.palette.action.hover,
                      },
                    }}
                  >
                    <TableCell>{complaint.submittedBy?.name}</TableCell>
                    <TableCell>{complaint.submittedBy?.roomNumber}</TableCell>
                    <TableCell>
                      <Tooltip title={complaint.description}>
                        <Typography>{complaint.title}</Typography>
                      </Tooltip>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={complaint.category}
                        size="small"
                        color="primary"
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={complaint.status}
                        size="small"
                        color={
                          complaint.status === 'resolved'
                            ? 'success'
                            : complaint.status === 'in-progress'
                            ? 'warning'
                            : 'error'
                        }
                      />
                    </TableCell>
                    <TableCell>
                      {new Date(complaint.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="outlined"
                        size="small"
                        onClick={() => {
                          setSelectedComplaint(complaint);
                          setComplaintStatus(complaint.status);
                          setAdminResponse(complaint.adminResponse || '');
                          setResponseDialogOpen(true);
                        }}
                        sx={{ textTransform: 'none' }}
                      >
                        Respond
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {complaints.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7}>
                      <Alert severity="info">No complaints found</Alert>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>

        {/* Notice Dialog */}
        <Dialog
          open={noticeDialogOpen}
          onClose={() => setNoticeDialogOpen(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <AnnouncementIcon color="primary" />
              <Typography variant="h6">Add New Notice</Typography>
            </Box>
          </DialogTitle>
          <DialogContent sx={{ pt: 2 }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <TextField
                fullWidth
                label="Title"
                value={newNotice.title}
                onChange={(e) => setNewNotice({ ...newNotice, title: e.target.value })}
                required
              />
              <TextField
                fullWidth
                label="Content"
                value={newNotice.content}
                onChange={(e) => setNewNotice({ ...newNotice, content: e.target.value })}
                multiline
                rows={4}
                required
              />
              <TextField
                select
                fullWidth
                label="Priority"
                value={newNotice.priority}
                onChange={(e) => setNewNotice({ ...newNotice, priority: e.target.value as 'low' | 'medium' | 'high' })}
              >
                <MenuItem value="low">Low</MenuItem>
                <MenuItem value="medium">Medium</MenuItem>
                <MenuItem value="high">High</MenuItem>
              </TextField>
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setNoticeDialogOpen(false)}>Cancel</Button>
            <Button variant="contained" onClick={handleAddNotice}>Add Notice</Button>
          </DialogActions>
        </Dialog>

        {/* Response Dialog */}
        <Dialog
          open={responseDialogOpen}
          onClose={() => setResponseDialogOpen(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <ReportIcon color="primary" />
              <Typography variant="h6">Respond to Complaint</Typography>
            </Box>
          </DialogTitle>
          <DialogContent sx={{ pt: 2 }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {selectedComplaint && (
                <>
                  <Box>
                    <Typography variant="subtitle1" fontWeight="600">
                      {selectedComplaint.title}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                      <PersonIcon sx={{ fontSize: 16, color: theme.palette.text.secondary }} />
                      <Typography variant="body2" color="text.secondary">
                        From {selectedComplaint.submittedBy?.name} (Room {selectedComplaint.submittedBy?.roomNumber})
                      </Typography>
                    </Box>
                  </Box>
                  <Typography variant="body2" color="text.secondary">
                    {selectedComplaint.description}
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                    <Chip
                      label={selectedComplaint.category}
                      size="small"
                      color="primary"
                      variant="outlined"
                    />
                    <Typography variant="caption" color="text.secondary">
                      Submitted on {new Date(selectedComplaint.createdAt).toLocaleDateString()}
                    </Typography>
                  </Box>
                  <Divider />
                  <FormControl fullWidth>
                    <InputLabel>Status</InputLabel>
                    <Select
                      value={complaintStatus}
                      label="Status"
                      onChange={(e) => setComplaintStatus(e.target.value as typeof complaintStatus)}
                    >
                      <MenuItem value="pending">Pending</MenuItem>
                      <MenuItem value="in-progress">In Progress</MenuItem>
                      <MenuItem value="resolved">Resolved</MenuItem>
                    </Select>
                  </FormControl>
                  <TextField
                    fullWidth
                    label="Response"
                    multiline
                    rows={4}
                    value={adminResponse}
                    onChange={(e) => setAdminResponse(e.target.value)}
                  />
                </>
              )}
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setResponseDialogOpen(false)}>Cancel</Button>
            <Button
              variant="contained"
              onClick={handleUpdateComplaint}
              disabled={!adminResponse.trim()}
            >
              Update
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
    </Box>
  );
};

export default UserManagement;
