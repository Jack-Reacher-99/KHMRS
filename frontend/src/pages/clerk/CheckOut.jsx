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
  ExitToApp,
  Person,
  Hotel,
  CalendarToday,
  CreditCard,
  Receipt,
  Search,
} from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import { fetchReservationsByStatus, checkOutReservation } from '../../store/slices/reservationSlice';
import { fetchRooms } from '../../store/slices/roomSlice';
import DataTable from '../../components/common/DataTable';
import toast from 'react-hot-toast';

const CheckOut = () => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const { items: reservations, loading } = useSelector((state) => state.reservations);
  const { items: rooms } = useSelector((state) => state.rooms);
  const [selectedReservation, setSelectedReservation] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [checkOutDialog, setCheckOutDialog] = useState(false);
  const [checkOutData, setCheckOutData] = useState({
    actualCheckOutTime: '',
    additionalCharges: 0,
    damageCharges: 0,
    notes: '',
    paymentMethod: '',
  });

  useEffect(() => {
    dispatch(fetchReservationsByStatus('CHECKED_IN'));
    dispatch(fetchRooms());
  }, [dispatch]);

  const today = new Date().toISOString().split('T')[0];
  const todayCheckOuts = (Array.isArray(reservations) ? reservations : [])?.filter(r => {
    const checkOutDate = r.checkOutDate?.split('T')[0];
    return checkOutDate === today && r.status === 'CHECKED_IN';
  }) || [];

  const filteredReservations = todayCheckOuts.filter(reservation =>
    reservation.confirmation_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    reservation.customerId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    reservation.roomId?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCheckOutClick = (reservation) => {
    setSelectedReservation(reservation);
    setCheckOutData({
      actualCheckOutTime: new Date().toISOString(),
      additionalCharges: 0,
      damageCharges: 0,
      notes: '',
      paymentMethod: 'CASH',
    });
    setCheckOutDialog(true);
  };

  const handleCheckOutConfirm = async () => {
    if (!selectedReservation) return;

    try {
      await dispatch(checkOutReservation({
        id: selectedReservation._id,
        data: checkOutData
      })).unwrap();

      setCheckOutDialog(false);
      setSelectedReservation(null);
      // Refresh the reservations list
      dispatch(fetchReservationsByStatus('CHECKED_IN'));
    } catch (error) {
      toast.error(error || 'Failed to check out guest');
    }
  };

  const getRoomDetails = (roomId) => {
    return rooms?.find(room => room._id === roomId) || {};
  };

  const calculateTotalAmount = (reservation) => {
    if (!reservation) return 0;
    const baseAmount = reservation.total_amount || 0;
    const additionalCharges = checkOutData.additionalCharges || 0;
    const damageCharges = checkOutData.damageCharges || 0;
    return baseAmount + additionalCharges + damageCharges;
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
          startIcon={<ExitToApp />}
          onClick={() => handleCheckOutClick(cell.row.original)}
          sx={{ borderRadius: 2 }}
          color="error"
        >
          Check Out
        </Button>
      ),
    },
  ];

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight={700} gutterBottom>
          Guest Check-Out
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Process guest check-outs for today's departing reservations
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
                ? 'linear-gradient(135deg, rgba(255, 152, 0, 0.15) 0%, rgba(245, 124, 0, 0.1) 100%)'
                : 'linear-gradient(135deg, rgba(255, 152, 0, 0.1) 0%, rgba(245, 124, 0, 0.05) 100%)',
              backdropFilter: 'blur(10px)',
              border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
              borderRadius: 3,
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Today's Check-Outs
                  </Typography>
                  <Typography variant="h3" fontWeight={700}>
                    {filteredReservations.length}
                  </Typography>
                </Box>
                <ExitToApp sx={{ fontSize: 40, color: 'warning.main' }} />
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

      {/* Check-Out Dialog */}
      <Dialog
        open={checkOutDialog}
        onClose={() => setCheckOutDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 700 }}>
          Confirm Guest Check-Out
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
                    <Typography variant="body2">
                      <strong>Base Amount:</strong> LKR {selectedReservation.total_amount?.toLocaleString() || 0}
                    </Typography>
                  </Alert>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Actual Check-Out Time"
                    type="datetime-local"
                    value={checkOutData.actualCheckOutTime.slice(0, 16)}
                    onChange={(e) => setCheckOutData({ ...checkOutData, actualCheckOutTime: e.target.value })}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Payment Method"
                    select
                    value={checkOutData.paymentMethod}
                    onChange={(e) => setCheckOutData({ ...checkOutData, paymentMethod: e.target.value })}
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
                    label="Additional Charges (LKR)"
                    type="number"
                    value={checkOutData.additionalCharges}
                    onChange={(e) => setCheckOutData({ ...checkOutData, additionalCharges: parseFloat(e.target.value) || 0 })}
                    inputProps={{ min: 0, step: 0.01 }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Damage Charges (LKR)"
                    type="number"
                    value={checkOutData.damageCharges}
                    onChange={(e) => setCheckOutData({ ...checkOutData, damageCharges: parseFloat(e.target.value) || 0 })}
                    inputProps={{ min: 0, step: 0.01 }}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Notes"
                    multiline
                    rows={3}
                    value={checkOutData.notes}
                    onChange={(e) => setCheckOutData({ ...checkOutData, notes: e.target.value })}
                    placeholder="Any notes about the check-out process..."
                  />
                </Grid>
                <Grid item xs={12}>
                  <Alert severity="success" sx={{ mt: 2 }}>
                    <Typography variant="body2" fontWeight={600}>
                      Total Amount Due: LKR {calculateTotalAmount(selectedReservation).toLocaleString()}
                    </Typography>
                  </Alert>
                </Grid>
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCheckOutDialog(false)}>Cancel</Button>
          <Button
            onClick={handleCheckOutConfirm}
            variant="contained"
            startIcon={<Receipt />}
            sx={{ borderRadius: 2 }}
            color="error"
          >
            Confirm Check-Out
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default CheckOut;
