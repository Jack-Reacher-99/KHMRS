import { useEffect } from 'react';
import { Grid, Typography, Box, Button } from '@mui/material';
import { AttachMoney, TrendingUp, Assessment, Event, Person } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { fetchReservations } from '../../store/slices/reservationSlice';
import StatCard from '../../components/common/StatCard';
import ChartCard from '../../components/common/ChartCard';
import {
  PageHeader,
  CollapsibleSection,
} from '../admin/common';

const ManagerDashboard = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { items: reservations } = useSelector((state) => state.reservations);

  useEffect(() => {
    dispatch(fetchReservations());
  }, [dispatch]);

  const monthlyData = [
    { month: 'Jan', bookings: 45, revenue: 180000 },
    { month: 'Feb', bookings: 52, revenue: 208000 },
    { month: 'Mar', bookings: 48, revenue: 192000 },
    { month: 'Apr', bookings: 61, revenue: 244000 },
    { month: 'May', bookings: 55, revenue: 220000 },
    { month: 'Jun', bookings: 67, revenue: 268000 },
  ];

  return (
    <Box
      sx={{
        width: '100%',
        p: { xs: 1.5, sm: 2 },
        maxHeight: '78vh',
        overflowY: 'auto'
      }}
    >
      <PageHeader
        title="Manager Dashboard"
        subtitle="Overview of hotel performance and metrics"
      />

      <CollapsibleSection
        title="Performance Overview"
        variant="primary"
        defaultExpanded={true}
      >
        <Grid container spacing={2} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Button
              variant="contained"
              startIcon={<Assessment />}
              onClick={() => navigate('/manager/reports')}
              fullWidth
              sx={{
                background: 'linear-gradient(135deg, var(--luxury-primary) 0%, var(--luxury-secondary) 100%)',
                '&:hover': {
                  background: 'linear-gradient(135deg, var(--luxury-secondary) 0%, var(--luxury-primary) 100%)',
                }
              }}
            >
              View Reports
            </Button>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Button
              variant="contained"
              startIcon={<AttachMoney />}
              onClick={() => navigate('/manager/revenue')}
              fullWidth
              sx={{
                background: 'linear-gradient(135deg, var(--luxury-primary) 0%, var(--luxury-secondary) 100%)',
                '&:hover': {
                  background: 'linear-gradient(135deg, var(--luxury-secondary) 0%, var(--luxury-primary) 100%)',
                }
              }}
            >
              Revenue
            </Button>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Button
              variant="contained"
              startIcon={<Person />}
              onClick={() => navigate('/manager/staff')}
              fullWidth
              sx={{
                background: 'linear-gradient(135deg, var(--luxury-primary) 0%, var(--luxury-secondary) 100%)',
                '&:hover': {
                  background: 'linear-gradient(135deg, var(--luxury-secondary) 0%, var(--luxury-primary) 100%)',
                }
              }}
            >
              Staff
            </Button>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Button
              variant="contained"
              startIcon={<Event />}
              onClick={() => navigate('/manager/reservations')}
              fullWidth
              sx={{
                background: 'linear-gradient(135deg, var(--luxury-primary) 0%, var(--luxury-secondary) 100%)',
                '&:hover': {
                  background: 'linear-gradient(135deg, var(--luxury-secondary) 0%, var(--luxury-primary) 100%)',
                }
              }}
            >
              Reservations
            </Button>
          </Grid>
        </Grid>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Monthly Revenue"
            value="268k"
            suffix=" LKR"
            icon={AttachMoney}
            color="success"
            trend="up"
            trendValue="+18%"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Bookings"
            value={reservations?.length || 0}
            icon={Event}
            color="primary"
            trend="up"
            trendValue="+12%"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Occupancy Rate"
            value="78"
            suffix="%"
            icon={TrendingUp}
            color="info"
            trend="up"
            trendValue="+5%"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Avg. Daily Rate"
            value="4.2k"
            suffix=" LKR"
            icon={AttachMoney}
            color="warning"
            trend="up"
            trendValue="+8%"
          />
        </Grid>
      </Grid>

        <Grid container spacing={3}>
          <Grid item xs={12}>
            <ChartCard title="Monthly Performance" height={400}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis yAxisId="left" orientation="left" stroke="#8884d8" />
                  <YAxis yAxisId="right" orientation="right" stroke="#82ca9d" />
                  <Tooltip />
                  <Legend />
                  <Bar yAxisId="left" dataKey="bookings" fill="#8884d8" name="Bookings" />
                  <Bar yAxisId="right" dataKey="revenue" fill="#82ca9d" name="Revenue (LKR)" />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </Grid>
        </Grid>
      </CollapsibleSection>
    </Box>
  );
};

export default ManagerDashboard;
