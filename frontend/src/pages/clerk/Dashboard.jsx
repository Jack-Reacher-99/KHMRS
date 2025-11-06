import { useEffect } from 'react';
import { Grid, Typography, Box, Button } from '@mui/material';
import { Login, ExitToApp, Event, People } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchReservationsByStatus } from '../../store/slices/reservationSlice';
import StatCard from '../../components/common/StatCard';
import DataTable from '../../components/common/DataTable';

const ClerkDashboard = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { items: reservations, loading } = useSelector((state) => state.reservations);

  useEffect(() => {
    dispatch(fetchReservationsByStatus('CONFIRMED'));
  }, [dispatch]);

  const todayCheckIns = (Array.isArray(reservations) ? reservations : [])?.filter(r => {
    const today = new Date().toISOString().split('T')[0];
    return r.checkInDate?.split('T')[0] === today;
  }) || [];

  const todayCheckOuts = (Array.isArray(reservations) ? reservations : [])?.filter(r => {
    const today = new Date().toISOString().split('T')[0];
    return r.checkOutDate?.split('T')[0] === today;
  }) || [];

  const columns = [
    { accessorKey: 'customerId', header: 'Customer', size: 150 },
    { accessorKey: 'roomId', header: 'Room', size: 100 },
    { accessorKey: 'checkInDate', header: 'Check-In', size: 150 },
    { accessorKey: 'status', header: 'Status', size: 120 },
  ];

  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight={700}>
          Clerk Dashboard
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
          Manage check-ins and check-outs for today
        </Typography>
      </Box>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Today's Check-Ins"
            value={todayCheckIns.length}
            icon={Login}
            color="primary"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Today's Check-Outs"
            value={todayCheckOuts.length}
            icon={ExitToApp}
            color="success"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Active Bookings"
            value={Array.isArray(reservations) ? reservations.length : 0}
            icon={Event}
            color="info"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Guests Today"
            value={todayCheckIns.length + todayCheckOuts.length}
            icon={People}
            color="warning"
          />
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6" fontWeight={600}>
              Pending Check-Ins
            </Typography>
            <Button variant="contained" size="small" onClick={() => navigate('/clerk/checkin')}>
              Check In
            </Button>
          </Box>
          <DataTable
            data={todayCheckIns}
            columns={columns}
            enablePagination={false}
            isLoading={loading}
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6" fontWeight={600}>
              Pending Check-Outs
            </Typography>
            <Button variant="contained" size="small" onClick={() => navigate('/clerk/checkout')}>
              Check Out
            </Button>
          </Box>
          <DataTable
            data={todayCheckOuts}
            columns={columns}
            enablePagination={false}
            isLoading={loading}
          />
        </Grid>
      </Grid>
    </Box>
  );
};

export default ClerkDashboard;
