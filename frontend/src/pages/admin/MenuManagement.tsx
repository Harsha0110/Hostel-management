import React, { useState, useEffect } from 'react';
import axiosInstance from '../../utils/axios.js';
import {
  Box,
  Button,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Container,
  Typography,
  IconButton,
  useTheme,
  Alert,
  Snackbar,
  LinearProgress,
} from '@mui/material';
import {
  Add as AddIcon,
  Close as CloseIcon,
  Restaurant as RestaurantIcon,
  FreeBreakfast as BreakfastIcon,
  LunchDining as LunchIcon,
  DinnerDining as DinnerIcon,
} from '@mui/icons-material';
//import axios from 'axios';

interface Menu {
  id: string;
  date: string;
  meals: {
    breakfast: string;
    lunch: string;
    dinner: string;
  };
}

const MenuManagement: React.FC = () => {
  const theme = useTheme();
  const [menus, setMenus] = useState<Menu[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success' as 'success' | 'error'
  });
  const [newMenu, setNewMenu] = useState({
    date: '',
    breakfast: '',
    lunch: '',
    dinner: ''
  });

  useEffect(() => {
    fetchMenus();
  }, []);

  const fetchMenus = async () => {
    setLoading(true);
    try {
      const response = await axiosInstance.get('/api/admin/menu');
      setMenus(response.data);
      showSnackbar('Menus fetched successfully', 'success');
    } catch (error) {
      console.error('Error fetching menus:', error);
      showSnackbar('Error fetching menus', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleAddMenu = async () => {
    try {
      if (!newMenu.date || !newMenu.breakfast || !newMenu.lunch || !newMenu.dinner) {
        showSnackbar('Please fill in all fields', 'error');
        return;
      }

      await axiosInstance.post('/api/admin/menu', {
        date: newMenu.date,
        meals: {
          breakfast: newMenu.breakfast,
          lunch: newMenu.lunch,
          dinner: newMenu.dinner
        }
      });
      setOpen(false);
      setNewMenu({ date: '', breakfast: '', lunch: '', dinner: '' });
      fetchMenus();
      showSnackbar('Menu added successfully', 'success');
    } catch (error: any) {
      console.error('Error adding menu:', error);
      showSnackbar(error.response?.data?.message || 'Error adding menu', 'error');
    }
  };

  const showSnackbar = (message: string, severity: 'success' | 'error') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  if (loading) {
    return <LinearProgress />;
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Paper
        elevation={0}
        sx={{
          p: 3,
          borderRadius: 2,
          border: `1px solid ${theme.palette.divider}`,
        }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <RestaurantIcon sx={{ fontSize: 30, color: theme.palette.primary.main }} />
            <Typography variant="h4" component="h1" fontWeight={600}>
              Menu Management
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
            Add New Menu
          </Button>
        </Box>

        <TableContainer sx={{ borderRadius: 2, overflow: 'hidden' }}>
          <Table>
            <TableHead>
              <TableRow sx={{ backgroundColor: theme.palette.primary.main }}>
                <TableCell sx={{ color: 'white', fontWeight: 600 }}>Date</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 600 }}>Breakfast</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 600 }}>Lunch</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 600 }}>Dinner</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {menus.map((menu) => (
                <TableRow
                  key={menu.id}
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
                  <TableCell sx={{ fontWeight: 500 }}>
                    {new Date(menu.date).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <BreakfastIcon color="primary" sx={{ fontSize: 20 }} />
                      {menu.meals.breakfast}
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <LunchIcon color="primary" sx={{ fontSize: 20 }} />
                      {menu.meals.lunch}
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <DinnerIcon color="primary" sx={{ fontSize: 20 }} />
                      {menu.meals.dinner}
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        {menus.length === 0 && (
          <Alert severity="info" sx={{ mt: 2 }}>
            No menus found
          </Alert>
        )}
      </Paper>

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        PaperProps={{
          sx: {
            borderRadius: 2,
            maxWidth: '500px',
            width: '100%',
          }
        }}
      >
        <DialogTitle sx={{ 
          pb: 1,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <RestaurantIcon color="primary" />
            <Typography variant="h6">Add New Menu</Typography>
          </Box>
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
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              type="date"
              fullWidth
              label="Date"
              value={newMenu.date}
              onChange={(e) => setNewMenu({ ...newMenu, date: e.target.value })}
              InputLabelProps={{ shrink: true }}
            />
            <TextField
              fullWidth
              label="Breakfast"
              value={newMenu.breakfast}
              onChange={(e) => setNewMenu({ ...newMenu, breakfast: e.target.value })}
              InputProps={{
                startAdornment: <BreakfastIcon color="action" sx={{ mr: 1 }} />,
              }}
              placeholder="Enter breakfast menu"
            />
            <TextField
              fullWidth
              label="Lunch"
              value={newMenu.lunch}
              onChange={(e) => setNewMenu({ ...newMenu, lunch: e.target.value })}
              InputProps={{
                startAdornment: <LunchIcon color="action" sx={{ mr: 1 }} />,
              }}
              placeholder="Enter lunch menu"
            />
            <TextField
              fullWidth
              label="Dinner"
              value={newMenu.dinner}
              onChange={(e) => setNewMenu({ ...newMenu, dinner: e.target.value })}
              InputProps={{
                startAdornment: <DinnerIcon color="action" sx={{ mr: 1 }} />,
              }}
              placeholder="Enter dinner menu"
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2.5, pt: 1.5 }}>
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
            variant="contained"
            onClick={handleAddMenu}
            sx={{
              px: 3,
              borderRadius: 1,
              textTransform: 'none',
            }}
          >
            Add Menu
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

export default MenuManagement;