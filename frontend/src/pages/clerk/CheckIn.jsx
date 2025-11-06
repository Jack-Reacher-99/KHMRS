import { useEffect, useState } from 'react';
import {
  Container,
  Typography,
  Paper,
  Box,
  Button,
  TextField,
  Grid,
  Alert,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  useTheme,
  alpha,
} from '@mui/material';
import {
  CheckCircle,
  Person,
  Hotel,
  CalendarToday,
  CreditCard,
  Search,
} from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import { fetchReservationsByStatus, checkInReservation } from '../../store/slices/reservationSlice';
import { fetchRooms } from '../../store/slices/roomSlice';
import DataTable from '../../components/common/DataTable';
import toast from 'react-hot-toast';

const CheckIn = () => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const { items: reservations, loading } = useSelector((state) => state.reservations);
  const { items: rooms } = useSelector((state) => state.rooms);
  const [selectedReservation, setSelectedReservation] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [checkInDialog, setCheckInDialog] = useState(false);
  const [checkInData, setCheckInData] = useState({
    actualCheckInTime: '',
    guestCount: 1,
    specialRequests: '',
    paymentMethod: '',
  });

  useEffect(() => {
    dispatch(fetchReservationsByStatus('CONFIRMED'));
    dispatch(fetchRooms());
  }, [dispatch]);

  const today = new Date().toISOString().split('T')[0];
  const todayCheckIns = (Array.isArray(reservations) ? reservations : []).filter(r => {
    const checkInDate = r.checkInDate?.split('T')[0];
    return checkInDate === today && r.status === 'CONFIRMED';
  });

  const filteredReservations = todayCheckIns.filter(reservation =>
    reservation.confirmation_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    reservation.customerId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    reservation.roomId?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCheckInClick = (reservation) => {
    setSelectedReservation(reservation);
    setCheckInData({
      actualCheckInTime: new Date().toISOString(),
      guestCount: reservation.guests || 1,
      specialRequests: reservation.specialRequests || '',
      paymentMethod: 'CASH',
    });
    setCheckInDialog(true);
  };

  const handleCheckInConfirm = async () => {
    if (!selectedReservation) return;

    try {
      await dispatch(checkInReservation({
        id: selectedReservation._id,
        data: checkInData
      })).unwrap();

      setCheckInDialog(false);
      setSelectedReservation(null);
      // Refresh the reservations list
      dispatch(fetchReservationsByStatus('CONFIRMED'));
    } catch (error) {
      toast.error(error || 'Failed to check in guest');
    }
  };

  const getRoomDetails = (roomId) => {
    return rooms?.find(room => room._id === roomId) || {};
  };

  const columns = [
    { accessorKey: 'confirmation_number', header: 'Confirmation #', size: 150 },
    { accessorKey: 'customerId', header: 'Customer', size: 150 },
    {
      accessorKey: 'roomId',
      header: 'Room',
      size: 100,
      Cell: ({ cell }) => {
        const room = getRoomDetails(cell.getValue());
        return room.roomNumber || cell.getValue();
      },
    },
    {
      accessorKey: 'checkInDate',
      header: 'Check-In Date',
      size: 120,
      Cell: ({ cell }) => new Date(cell.getValue()).toLocaleDateString(),
    },
    {
      accessorKey: 'checkOutDate',
      header: 'Check-Out Date',
      size: 120,
      Cell: ({ cell }) => new Date(cell.getValue()).toLocaleDateString(),
    },
    { accessorKey: 'guests', header: 'Guests', size: 80 },
    {
      accessorKey: 'total_amount',
      header: 'Total Amount',
      size: 120,
      Cell: ({ cell }) => `LKR ${cell.getValue()?.toLocaleString() || 0}`,
    },
    {
      accessorKey: 'actions',
      header: 'Actions',
      size: 120,
      Cell: ({ cell }) => (
        <Button
          variant="contained"
          size="small"
          startIcon={<CheckCircle />}
          onClick={() => handleCheckInClick(cell.row.original)}
          sx={{ borderRadius: 2 }}
        >
          Check In
        </Button>
      ),
    },
  ];

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight={700} gutterBottom>
          Guest Check-In
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Process guest check-ins for today's confirmed reservations
        </Typography>
      </Box>

      {/* Search and Stats */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={8}>
          <TextField
            fullWidth
            placeholder="Search by confirmation number, customer, or room..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: <Search sx={{ color: 'action.active', mr: 1 }} />,
            }}
            sx={{
              background: theme.palette.mode === 'dark'
                ? 'linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)'
                : 'linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.7) 100%)',
              backdropFilter: 'blur(10px)',
              border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
              borderRadius: 3,
            }}
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <Card
            elevation={0}
            sx={{
              background: theme.palette.mode === 'dark'
                ? 'linear-gradient(135deg, rgba(76, 175, 80, 0.15) 0%, rgba(56, 142, 60, 0.1) 100%)'
                : 'linear-gradient(135deg, rgba(76, 175, 80, 0.1) 0%, rgba(56, 142, 60, 0.05) 100%)',
              backdropFilter: 'blur(10px)',
              border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
              borderRadius: 3,
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Today's Check-Ins
                  </Typography>
                  <Typography variant="h3" fontWeight={700}>
                    {filteredReservations.length}
                  </Typography>
                </Box>
                <CheckCircle sx={{ fontSize: 40, color: 'success.main' }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Reservations Table */}
      <Paper
        sx={{
          p: 3,
          background: theme.palette.mode === 'dark'
            ? 'linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)'
            : 'linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.7) 100%)',
          backdropFilter: 'blur(20px)',
          border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
          borderRadius: 3,
          boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
        }}
      >
        <DataTable
          data={filteredReservations}
          columns={columns}
          isLoading={loading}
          enableColumnFilters
          enablePagination
        />
      </Paper>

      {/* Check-In Dialog */}
      <Dialog
        open={checkInDialog}
        onClose={() => setCheckInDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 700 }}>
          Confirm Guest Check-In
        </DialogTitle>
        <DialogContent>
          {selectedReservation && (
            <Box sx={{ pt: 2 }}>
              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <Alert severity="info" sx={{ mb: 2 }}>
                    <Typography variant="body2">
                      <strong>Reservation:</strong> {selectedReservation.confirmation_number}
                    </Typography>
                    <Typography variant="body2">
                      <strong>Guest:</strong> {selectedReservation.customerId}
                    </Typography>
                    <Typography variant="body2">
                      <strong>Room:</strong> {getRoomDetails(selectedReservation.roomId).roomNumber}
                    </Typography>
                  </Alert>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Actual Check-In Time"
                    type="datetime-local"
                    value={checkInData.actualCheckInTime.slice(0, 16)}
                    onChange={(e) => setCheckInData({ ...checkInData, actualCheckInTime: e.target.value })}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Number of Guests"
                    type="number"
                    value={checkInData.guestCount}
                    onChange={(e) => setCheckInData({ ...checkInData, guestCount: parseInt(e.target.value) || 1 })}
                    inputProps={{ min: 1 }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Payment Method"
                    select
                    value={checkInData.paymentMethod}
                    onChange={(e) => setCheckInData({ ...checkInData, paymentMethod: e.target.value })}
                  >
                    <MenuItem value="CASH">Cash</MenuItem>
                    <MenuItem value="CARD">Card</MenuItem>
                    <MenuItem value="BANK_TRANSFER">Bank Transfer</MenuItem>
                    <MenuItem value="DIGITAL_WALLET">Digital Wallet</MenuItem>
                  </TextField>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Special Requests"
                    multiline
                    rows={2}
                    value={checkInData.specialRequests}
                    onChange={(e) => setCheckInData({ ...checkInData, specialRequests: e.target.value })}
                    placeholder="Any special requests or notes..."
                  />
                </Grid>
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCheckInDialog(false)}>Cancel</Button>
          <Button
            onClick={handleCheckInConfirm}
            variant="contained"
            startIcon={<CheckCircle />}
            sx={{ borderRadius: 2 }}
          >
            Confirm Check-In
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default CheckIn;
