import { useEffect, useState, useCallback } from 'react';
import {
  Typography,
  Paper,
  Box,
  Button,
  Grid,
  IconButton,
  Chip,
  Alert,
  useTheme,
  alpha,
  InputAdornment,
  Tooltip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Dialog,
  Card,
  CardContent,
  Collapse,
} from '@mui/material';
import {
  Event,
  Edit,
  Delete,
  Search,
  Refresh,
  CheckCircle,
  Cancel,
  Hotel,
  Person,
  CalendarToday,
  Receipt,
  ExpandMore,
  ExpandLess,
} from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchReservations,
  deleteReservation,
} from '../../store/slices/reservationSlice';
import { fetchRooms } from '../../store/slices/roomSlice';
import { fetchCustomers } from '../../store/slices/customerSlice';
import DataTable from '../../components/common/DataTable';
import ReservationFormDialog from '../../components/reservation/ReservationFormDialog';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import {
  PageHeader,
  StatsCard,
  CollapsibleSection,
  SearchFilters,
  DataTableSection
} from '../admin/common';

const ManagerReservations = () => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const { items: reservations, loading, error } = useSelector((state) => state.reservations);
  const { items: customers } = useSelector((state) => state.customers);

  // Local state for data management
  const [reservationList, setReservationList] = useState([]);
  const [customerList, setCustomerList] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [editDialog, setEditDialog] = useState({ open: false, reservation: null });
  const [deleteDialog, setDeleteDialog] = useState({ open: false, reservation: null });

  useEffect(() => {
    dispatch(fetchReservations());
    dispatch(fetchRooms());
    dispatch(fetchCustomers());
  }, [dispatch]);

  // Update local state when Redux state changes
  useEffect(() => {
    if (reservations?.data) {
      setReservationList(reservations.data);
    }
  }, [reservations]);


  useEffect(() => {
    if (customers?.data) {
      setCustomerList(customers.data);
    }
  }, [customers]);

  const handleEdit = useCallback((reservation) => {
    setEditDialog({ open: true, reservation });
  }, []);

  const handleDelete = useCallback((reservation) => {
    setDeleteDialog({ open: true, reservation });
  }, []);


  const handleConfirmDelete = async () => {
    const { reservation } = deleteDialog;
    try {
      await dispatch(deleteReservation(reservation._id)).unwrap();
      toast.success('Reservation deleted successfully');
      setDeleteDialog({ open: false, reservation: null });
      // Refresh the data after deletion
      dispatch(fetchReservations());
    } catch (error) {
      toast.error(typeof error === 'string' ? error : 'Failed to delete reservation');
    }
  };

  const handleCloseDeleteDialog = () => {
    setDeleteDialog({ open: false, reservation: null });
  };


  const getCustomerDetails = (customerId) => {
    return customerList?.find(customer => customer._id === customerId) || {};
  };

  const getStatusColor = (status) => {
    const colors = {
      PENDING: 'warning',
      CONFIRMED: 'info',
      GUARANTEED: 'success',
      CHECKED_IN: 'primary',
      CHECKED_OUT: 'default',
      CANCELLED: 'error',
      NO_SHOW: 'error',
      AUTO_CANCELLED: 'error',
    };
    return colors[status] || 'default';
  };

  const filteredReservations = Array.isArray(reservationList)
    ? reservationList.filter(reservation => {
      const matchesSearch = reservation.confirmation_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        getCustomerDetails(reservation.customer)?.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        getCustomerDetails(reservation.customer)?.last_name?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'ALL' || reservation.status === statusFilter;
      return matchesSearch && matchesStatus;
    })
    : [];

  const columns = [
    {
      accessorKey: 'confirmation_number',
      header: 'Confirmation #',
      size: 160,
      Cell: ({ cell }) => (
        <Typography variant="body2" fontFamily="monospace" fontWeight={600} color="primary">
          {cell.getValue()}
        </Typography>
      ),
    },
    {
      accessorKey: 'customer',
      header: 'Customer',
      size: 200,
      Cell: ({ cell }) => {
        const customer = cell.getValue();
        console.log(customer)
        return (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Person sx={{ fontSize: 18, color: 'primary.main' }} />
            <Box>
              <Typography variant="body2" fontWeight={600}>
                {customer.first_name} {customer.last_name}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {customer.email}
              </Typography>
            </Box>
          </Box>
        );
      },
    },
    {
      accessorKey: 'rooms',
      header: 'Rooms',
      size: 120,
      Cell: ({ cell }) => {
        const roomIds = cell.getValue();
        return (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Hotel sx={{ fontSize: 18, color: 'primary.main' }} />
            <Typography variant="body2" fontWeight={500}>
              {Array.isArray(roomIds) ? roomIds.length : 1} Room{Array.isArray(roomIds) && roomIds.length !== 1 ? 's' : ''}
            </Typography>
          </Box>
        );
      },
    },
    {
      accessorKey: 'check_in_date',
      header: 'Check-In',
      size: 120,
      Cell: ({ cell }) => {
        const date = cell.getValue();
        return (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <CalendarToday sx={{ fontSize: 16, color: 'text.secondary' }} />
            <Typography variant="body2" fontWeight={500}>
              {date ? format(new Date(date), 'MMM dd') : '-'}
            </Typography>
          </Box>
        );
      },
    },
    {
      accessorKey: 'check_out_date',
      header: 'Check-Out',
      size: 120,
      Cell: ({ cell }) => {
        const date = cell.getValue();
        return (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <CalendarToday sx={{ fontSize: 16, color: 'text.secondary' }} />
            <Typography variant="body2" fontWeight={500}>
              {date ? format(new Date(date), 'MMM dd') : '-'}
            </Typography>
          </Box>
        );
      },
    },
    {
      accessorKey: 'guests',
      header: 'Guests',
      size: 80,
      Cell: ({ cell }) => (
        <Typography variant="body2" fontWeight={500} textAlign="center">
          {cell.getValue()}
        </Typography>
      )
    },
    {
      accessorKey: 'total_amount',
      header: 'Total Amount',
      size: 140,
      Cell: ({ cell }) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Receipt sx={{ fontSize: 16, color: 'success.main' }} />
          <Typography variant="body2" fontWeight={600} color="success.main">
            LKR {cell.getValue()?.toLocaleString() || 0}
          </Typography>
        </Box>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Status',
      size: 130,
      Cell: ({ cell }) => (
        <Chip
          label={cell.getValue()}
          color={getStatusColor(cell.getValue())}
          size="small"
          sx={{
            fontWeight: 600,
            fontSize: '0.75rem',
            minWidth: 90
          }}
        />
      ),
    },
    {
      accessorKey: 'actions',
      header: 'Actions',
      size: 140,
      Cell: ({ cell }) => {
        const reservation = cell.row.original;
        return (
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Tooltip title="Edit Reservation">
              <IconButton
                size="small"
                onClick={() => handleEdit(reservation)}
                sx={{
                  color: 'primary.main',
                  bgcolor: alpha(theme.palette.primary.main, 0.1),
                  '&:hover': {
                    bgcolor: alpha(theme.palette.primary.main, 0.2),
                    transform: 'scale(1.1)',
                  },
                  transition: 'all 0.2s ease',
                }}
              >
                <Edit fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title="Delete Reservation">
              <IconButton
                size="small"
                onClick={() => handleDelete(reservation._id)}
                sx={{
                  color: 'error.main',
                  bgcolor: alpha(theme.palette.error.main, 0.1),
                  '&:hover': {
                    bgcolor: alpha(theme.palette.error.main, 0.2),
                    transform: 'scale(1.1)',
                  },
                  transition: 'all 0.2s ease',
                }}
              >
                <Delete fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        );
      },
    },
  ];

  // Calculate reservation statistics
  const totalReservations = filteredReservations.length;
  const confirmedReservations = filteredReservations.filter(r => r.status === 'CONFIRMED').length;
  const checkedInReservations = filteredReservations.filter(r => r.status === 'CHECKED_IN').length;
  const cancelledReservations = filteredReservations.filter(r => ['CANCELLED', 'NO_SHOW', 'AUTO_CANCELLED'].includes(r.status)).length;

  return (
    <Box
      sx={{
        width: '100%',
        p: { xs: 1.5, sm: 2 },
        maxHeight: '78vh',
        overflowY: 'auto'
      }}
    >
      {/* Page Header */}
      <PageHeader
        title="Reservation Management"
        subtitle="Manage and monitor all hotel reservations"
        onClick={() => setEditDialog({ open: true, reservation: null })}
        text="New Reservation"
        ariaLabel="Create new reservation"
        icon={<Event />}
      />

      {/* Stats Section */}
      <CollapsibleSection
        title="Reservation Statistics"
        variant="primary"
        defaultExpanded={true}
      >
        <Grid container spacing={2}>
          <Grid item xs={6} sm={3}>
            <StatsCard
              title="Total Reservations"
              value={totalReservations}
              icon={Event}
              color="primary"
            />
          </Grid>
          <Grid item xs={6} sm={3}>
            <StatsCard
              title="Confirmed"
              value={confirmedReservations}
              icon={CheckCircle}
              color="success"
            />
          </Grid>
          <Grid item xs={6} sm={3}>
            <StatsCard
              title="Checked In"
              value={checkedInReservations}
              icon={Hotel}
              color="warning"
            />
          </Grid>
          <Grid item xs={6} sm={3}>
            <StatsCard
              title="Cancelled"
              value={cancelledReservations}
              icon={Cancel}
              color="error"
            />
          </Grid>
        </Grid>
      </CollapsibleSection>

      {/* Filters Section */}
      <CollapsibleSection
        title={`Search & Filters (${filteredReservations.length} results)`}
        variant="secondary"
        defaultExpanded={true}
      >
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              size="small"
              placeholder="Search by confirmation #, customer name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              sx={{ minWidth: '60vw' }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search sx={{ color: 'text.secondary', fontSize: 18 }} />
                  </InputAdornment>
                ),
              }}
              aria-label="Search reservations"
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <FormControl fullWidth size="small">
              <InputLabel>Status Filter</InputLabel>
              <Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                label="Status Filter"
                aria-label="Filter by reservation status"
              >
                <MenuItem value="ALL">All Statuses</MenuItem>
                <MenuItem value="PENDING">Pending</MenuItem>
                <MenuItem value="CONFIRMED">Confirmed</MenuItem>
                <MenuItem value="GUARANTEED">Guaranteed</MenuItem>
                <MenuItem value="CHECKED_IN">Checked In</MenuItem>
                <MenuItem value="CHECKED_OUT">Checked Out</MenuItem>
                <MenuItem value="CANCELLED">Cancelled</MenuItem>
                <MenuItem value="NO_SHOW">No Show</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={2}>
            <Button
              fullWidth
              variant="text"
              startIcon={<Refresh />}
              onClick={() => dispatch(fetchReservations())}
              size="small"
              aria-label="Refresh reservations data"
            >
              Refresh
            </Button>
          </Grid>
        </Grid>
      </CollapsibleSection>

      {error && (
        <Alert
          severity="error"
          sx={{
            mb: 3,
            borderRadius: 2,
            backdropFilter: 'blur(10px)',
          }}
        >
          {typeof error === 'string' ? error : 'An error occurred while loading reservations'}
        </Alert>
      )}

      {/* Table Section */}
      <CollapsibleSection
        title={`Reservations Data (${filteredReservations.length})`}
        variant="info"
        defaultExpanded={true}
      >
        <DataTableSection
          data={filteredReservations}
          columns={columns}
          isLoading={loading}
          error={error}
          emptyMessage="No reservations found matching your criteria"
          enableVirtualization={filteredReservations.length > 100}
          virtualHeight={500}
        />
      </CollapsibleSection>

      {/* Edit Reservation Dialog */}
      <ReservationFormDialog
        open={editDialog.open}
        onClose={() => setEditDialog({ open: false, reservation: null })}
        editingReservation={editDialog.reservation}
        onSuccess={() => dispatch(fetchReservations())}
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmationDialog
        open={deleteDialog.open}
        onClose={handleCloseDeleteDialog}
        onConfirm={handleConfirmDelete}
        title="Delete Reservation"
        message={`Are you sure you want to delete reservation "${deleteDialog.reservation?.confirmation_number}"? This action cannot be undone.`}
        confirmText="Delete Reservation"
        confirmColor="error"
        icon={<Delete />}
      />
    </Box>
  );
};

export default ManagerReservations;