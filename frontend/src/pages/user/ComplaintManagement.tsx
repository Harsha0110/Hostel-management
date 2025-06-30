import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Box,
  Typography,
  Button,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Alert,
  Divider,
  IconButton,
  Tooltip,
  Snackbar,
} from '@mui/material';
import {
  Report as ReportIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
} from '@mui/icons-material';
import { useTheme } from '@mui/material/styles';
import axiosInstance from '../../utils/axios.js';

interface Complaint {
  _id: string;
  title: string;
  description: string;
  status: 'pending' | 'in-progress' | 'resolved';
  category: 'maintenance' | 'food' | 'cleanliness' | 'others';
  adminResponse: string;
  createdAt: string;
  resolvedAt?: string;
}

const ComplaintManagement: React.FC = () => {
  const theme = useTheme();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success' as 'success' | 'error'
  });
  const [newComplaint, setNewComplaint] = useState({
    title: '',
    description: '',
    category: '',
  });

  useEffect(() => {
    fetchComplaints();
  }, []);

  const fetchComplaints = async () => {
    try {
      const response = await axiosInstance.get('/api/user/complaints');
      setComplaints(response.data);
    } catch (error) {
      console.error('Error fetching complaints:', error);
      showSnackbar('Error fetching complaints', 'error');
    }
  };

  const handleSubmitComplaint = async () => {
    try {
      await axiosInstance.post('/api/user/complaints', newComplaint);
      setDialogOpen(false);
      setNewComplaint({
        title: '',
        description: '',
        category: '',
      });
      await fetchComplaints();
      showSnackbar('Complaint submitted successfully', 'success');
    } catch (error) {
      console.error('Error submitting complaint:', error);
      showSnackbar('Error submitting complaint', 'error');
    }
  };

  const handleDeleteComplaint = async (complaintId: string) => {
    try {
      await axiosInstance.delete(`/api/user/complaints/${complaintId}`);
      await fetchComplaints();
      showSnackbar('Complaint deleted successfully', 'success');
    } catch (error) {
      console.error('Error deleting complaint:', error);
      showSnackbar('Error deleting complaint', 'error');
    }
  };

  const showSnackbar = (message: string, severity: 'success' | 'error') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'resolved':
        return theme.palette.success.main;
      case 'in-progress':
        return theme.palette.warning.main;
      default:
        return theme.palette.error.main;
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      <Paper
        elevation={0}
        sx={{
          p: 3,
          borderRadius: 2,
          border: `1px solid ${theme.palette.divider}`,
        }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <ReportIcon sx={{ fontSize: 30, color: theme.palette.primary.main }} />
            <Typography variant="h4" fontWeight={600}>My Complaints</Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setDialogOpen(true)}
          >
            New Complaint
          </Button>
        </Box>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {complaints.map((complaint) => (
            <Paper
              key={complaint._id}
              elevation={0}
              sx={{
                p: 2,
                border: `1px solid ${theme.palette.divider}`,
                borderLeft: `4px solid ${getStatusColor(complaint.status)}`,
                borderRadius: 1,
              }}
            >
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="h6">{complaint.title}</Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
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
                  {complaint.status === 'resolved' && (
                    <Tooltip title="Delete Complaint">
                      <IconButton
                        size="small"
                        onClick={() => handleDeleteComplaint(complaint._id)}
                        sx={{ 
                          color: theme.palette.error.main,
                          '&:hover': {
                            backgroundColor: theme.palette.error.light,
                          }
                        }}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  )}
                </Box>
              </Box>
              <Typography variant="body1" sx={{ mb: 2 }}>{complaint.description}</Typography>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <Chip
                  label={complaint.category}
                  size="small"
                  color="primary"
                  variant="outlined"
                />
                <Typography variant="caption" color="text.secondary">
                  Submitted on {new Date(complaint.createdAt).toLocaleDateString()}
                </Typography>
              </Box>
              {complaint.adminResponse && (
                <Box sx={{ mt: 2, p: 2, bgcolor: theme.palette.grey[50], borderRadius: 1 }}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Admin Response:
                  </Typography>
                  <Typography variant="body2">{complaint.adminResponse}</Typography>
                </Box>
              )}
            </Paper>
          ))}
          {complaints.length === 0 && (
            <Alert severity="info">You haven't submitted any complaints yet.</Alert>
          )}
        </Box>
      </Paper>

      {/* New Complaint Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <ReportIcon color="primary" />
            <Typography variant="h6">Submit New Complaint</Typography>
          </Box>
        </DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              fullWidth
              label="Title"
              value={newComplaint.title}
              onChange={(e) => setNewComplaint({ ...newComplaint, title: e.target.value })}
              required
            />
            <TextField
              fullWidth
              label="Description"
              value={newComplaint.description}
              onChange={(e) => setNewComplaint({ ...newComplaint, description: e.target.value })}
              multiline
              rows={4}
              required
            />
            <FormControl fullWidth required>
              <InputLabel>Category</InputLabel>
              <Select
              
                value={newComplaint.category}
                label="Category"
                onChange={(e) => setNewComplaint({ ...newComplaint, category: e.target.value })}
              >
                <MenuItem value="maintenance">Maintenance</MenuItem>
                <MenuItem value="food">Food</MenuItem>
                <MenuItem value="cleanliness">Cleanliness</MenuItem>
                <MenuItem value="others">Others</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleSubmitComplaint}
            disabled={!newComplaint.title || !newComplaint.description || !newComplaint.category}
          >
            Submit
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

export default ComplaintManagement; 