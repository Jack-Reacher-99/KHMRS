import { useEffect, useState } from 'react';
import { Grid, Typography, Box, Button, Card, CardContent, useTheme, alpha } from '@mui/material';
import {
  Business,
  Event,
  AttachMoney,
  TrendingUp,
  People,
  Flight,
  Assessment,
  CalendarToday,
} from '@mui/icons-material';
import { useAuthStore } from '../../store/authStore';
import { reservationService } from '../../services/reservationService';
import { travelCompanyService } from '../../services/travelCompanyService';
import StatCard from '../../components/common/StatCard';
import ChartCard from '../../components/common/ChartCard';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import toast from 'react-hot-toast';

const TravelCompanyDashboard = () => {
  const theme = useTheme();
  const { user } = useAuthStore();
  const [reservations, setReservations] = useState([]);
  const [companyData, setCompanyData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalReservations: 0,
    activeReservations: 0,
    totalRevenue: 0,
    monthlyBookings: 0,
  });

  useEffect(() => {
    if (user?.travelCompanyId) {
      fetchDashboardData();
    }
  }, [user]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // Fetch company data
      const companyResponse = await travelCompanyService.getTravelCompanyById(user.travelCompanyId);
      if (companyResponse.success) {
        setCompanyData(companyResponse.data);
      }

      // Fetch reservations for this travel company
      const reservationsResponse = await reservationService.getReservationsByTravelCompany(user.travelCompanyId);
      if (reservationsResponse.success) {
        const data = reservationsResponse.data || [];
        setReservations(data);

        // Calculate stats
        const totalReservations = data.length;
        const activeReservations = data.filter(r =>
          ['CONFIRMED', 'PENDING', 'GUARANTEED', 'CHECKED_IN'].includes(r.status)
        ).length;
        const totalRevenue = data
          .filter(r => r.status === 'CHECKED_OUT')
          .reduce((sum, r) => sum + (r.total_amount || 0), 0);

        // Calculate monthly bookings (current month)
        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();
        const monthlyBookings = data.filter(r => {
          const reservationDate = new Date(r.createdAt);
          return reservationDate.getMonth() === currentMonth &&
                 reservationDate.getFullYear() === currentYear;
        }).length;

        setStats({
          totalReservations,
          activeReservations,
          totalRevenue,
          monthlyBookings,
        });
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  // Mock data for charts
  const monthlyData = [
    { month: 'Jan', bookings: 25, revenue: 125000 },
    { month: 'Feb', bookings: 32, revenue: 160000 },
    { month: 'Mar', bookings: 28, revenue: 140000 },
    { month: 'Apr', bookings: 41, revenue: 205000 },
    { month: 'May', bookings: 35, revenue: 175000 },
    { month: 'Jun', bookings: 47, revenue: 235000 },
  ];

  const bookingStatusData = [
    { name: 'Confirmed', value: 45, color: '#4CAF50' },
    { name: 'Pending', value: 25, color: '#FF9800' },
    { name: 'Completed', value: 20, color: '#2196F3' },
    { name: 'Cancelled', value: 10, color: '#F44336' },
  ];

  if (loading) {
    return (
      <Box sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '400px',
        background: theme.palette.mode === 'dark'
          ? 'linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)'
          : 'linear-gradient(135deg, rgba(102, 126, 234, 0.05) 0%, rgba(118, 75, 162, 0.02) 100%)',
        borderRadius: 3,
        backdropFilter: 'blur(10px)',
        border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
      }}>
        <Typography variant="h6">Loading dashboard...</Typography>
      </Box>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight={700} gutterBottom>
          Travel Company Dashboard
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
          Welcome back, {companyData?.name || 'Travel Company'}! Here's your business overview.
        </Typography>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button variant="contained" startIcon={<Assessment />}>
            View Reports
          </Button>
          <Button variant="outlined" startIcon={<CalendarToday />}>
            Bookings Calendar
          </Button>
        </Box>
      </Box>

      {/* Stats Grid */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Reservations"
            value={stats.totalReservations}
            icon={Event}
            color="primary"
            trend="up"
            trendValue="+12%"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Active Bookings"
            value={stats.activeReservations}
            icon={Flight}
            color="success"
            trend="up"
            trendValue="+8%"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Monthly Revenue"
            value={`LKR ${stats.totalRevenue?.toLocaleString() || 0}`}
            icon={AttachMoney}
            color="warning"
            trend="up"
            trendValue="+15%"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="This Month"
            value={stats.monthlyBookings}
            icon={TrendingUp}
            color="info"
            trend="up"
            trendValue="+22%"
          />
        </Grid>
      </Grid>

      {/* Charts */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <ChartCard title="Monthly Performance" height={350}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value) => [`LKR ${value.toLocaleString()}`, 'Revenue']} />
                <Legend />
                <Line type="monotone" dataKey="revenue" stroke="#8884d8" strokeWidth={3} name="Revenue (LKR)" />
                <Line type="monotone" dataKey="bookings" stroke="#82ca9d" strokeWidth={2} name="Bookings" />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>
        </Grid>
        <Grid item xs={12} md={4}>
          <ChartCard title="Booking Status" height={350}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={bookingStatusData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#8884d8" />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </Grid>
      </Grid>

      {/* Recent Reservations */}
      <Box sx={{ mt: 4 }}>
        <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
          Recent Reservations
        </Typography>
        <Grid container spacing={2}>
          {reservations.slice(0, 6).map((reservation) => (
            <Grid item xs={12} md={6} lg={4} key={reservation._id}>
              <Card
                elevation={0}
                sx={{
                  background: theme.palette.mode === 'dark'
                    ? 'linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)'
                    : 'linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.7) 100%)',
                  backdropFilter: 'blur(10px)',
                  border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                  borderRadius: 3,
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                    <Typography variant="subtitle1" fontWeight={600}>
                      {reservation.confirmation_number}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {reservation.status}
                    </Typography>
                  </Box>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Customer: {reservation.customerId}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Check-in: {new Date(reservation.checkInDate).toLocaleDateString()}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Amount: LKR {reservation.total_amount?.toLocaleString() || 0}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>
    </Box>
  );
};

export default TravelCompanyDashboard;