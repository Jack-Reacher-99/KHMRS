import { useEffect, useState } from 'react';
import {
  Grid,
  Typography,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Alert,
  Chip,
  Paper,
  alpha,
  useTheme
} from '@mui/material';
import {
  Event,
  MeetingRoom,
  AttachMoney,
  AddCircle,
  CalendarToday,
  PersonOutline,
  TrendingUp,
  Hotel,
  ReceiptLong
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { reservationService } from '../../services/reservationService';
import { format } from 'date-fns';
import { toast } from 'react-hot-toast';
import {
  PageHeader,
  StatsCard,
  CollapsibleSection,
} from '../admin/common';

const CustomerDashboard = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const { user } = useAuthStore();
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    active: 0,
    completed: 0,
    totalSpent: 0,
  });

  useEffect(() => {
    if (user?._id) {
      fetchReservations();
    }
  }, [user]);

  const fetchReservations = async () => {
    setLoading(true);
    try {
      const response = await reservationService.getReservationsByUserId(user._id);
      if (response.success) {
        const data = response.data || [];
        setReservations(data);

        // Calculate stats
        const active = data.filter(r =>
          ['CONFIRMED', 'PENDING', 'GUARANTEED', 'CHECKED_IN'].includes(r.status)
        ).length;
        const completed = data.filter(r => r.status === 'CHECKED_OUT').length;
        const totalSpent = data
          .filter(r => r.status === 'CHECKED_OUT')
          .reduce((sum, r) => sum + (r.total_amount || 0), 0);

        setStats({ active, completed, totalSpent });
      }
    } catch (error) {
      console.error('Error fetching reservations:', error);
      toast.error('Failed to load reservations');
    } finally {
      setLoading(false);
    }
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
        <CircularProgress
          size={60}
          sx={{
            color: theme.palette.primary.main,
          }}
        />
      </Box>
    );
  }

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
        title={`Welcome back, ${user?.first_name || user?.username || 'Guest'}!`}
        subtitle="Manage your reservations and book new rooms"
        onClick={() => navigate('/customer/book')}
        text="Book Room"
        ariaLabel="Book a new room"
        icon={<AddCircle />}
      />

      {/* Stats Section */}
      <CollapsibleSection
        title="Your Statistics"
        variant="primary"
        defaultExpanded={true}
      >
        <Grid container spacing={2}>
          <Grid item xs={6} sm={3}>
            <StatsCard
              title="Active Reservations"
              value={stats.active}
              icon={Event}
              color="primary"
            />
          </Grid>
          <Grid item xs={6} sm={3}>
            <StatsCard
              title="Completed Stays"
              value={stats.completed}
              icon={MeetingRoom}
              color="success"
            />
          </Grid>
          <Grid item xs={6} sm={3}>
            <StatsCard
              title="Total Spent"
              value={`LKR ${stats.totalSpent?.toLocaleString() || 0}`}
              icon={AttachMoney}
              color="warning"
            />
          </Grid>
          <Grid item xs={6} sm={3}>
            <StatsCard
              title="Total Reservations"
              value={(stats.active + stats.completed)}
              icon={Hotel}
              color="info"
            />
          </Grid>
        </Grid>
      </CollapsibleSection>

      {/* Recent Reservations */}
      <CollapsibleSection
        title={`Recent Reservations (${reservations?.length || 0})`}
        variant="info"
        defaultExpanded={true}
      >

          {!reservations || reservations.length === 0 ? (
            <Paper
              sx={{
                p: 6,
                textAlign: 'center',
                background: theme.palette.mode === 'dark'
                  ? 'linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)'
                  : 'linear-gradient(135deg, rgba(102, 126, 234, 0.05) 0%, rgba(118, 75, 162, 0.02) 100%)',
                backdropFilter: 'blur(10px)',
                border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                borderRadius: 3,
              }}
            >
              <Event sx={{ fontSize: 80, color: 'text.disabled', mb: 3, opacity: 0.5 }} />
              <Typography variant="h6" color="text.secondary" gutterBottom sx={{ fontWeight: 600 }}>
                No reservations yet
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 4, maxWidth: 400, mx: 'auto' }}>
                Start your journey with us by booking your first comfortable stay
              </Typography>
              <Button
                variant="contained"
                size="large"
                startIcon={<AddCircle />}
                onClick={() => navigate('/customer/book')}
                sx={{
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  borderRadius: 3,
                  px: 4,
                  py: 1.5,
                  fontWeight: 600,
                  boxShadow: '0 8px 25px rgba(102, 126, 234, 0.3)',
                  '&:hover': {
                    transform: 'translateY(-2px)',
                    boxShadow: '0 12px 35px rgba(102, 126, 234, 0.4)',
                  },
                  transition: 'all 0.3s ease',
                }}
              >
                Book Your First Stay
              </Button>
            </Paper>
          ) : (
            <>
              <Grid container spacing={3} sx={{ overflowY: 'auto' }}>
                {reservations.slice(0, 4).map((reservation) => (
                  <Grid item xs={12} md={8} lg={6} key={reservation?._id}>
                    <Card
                      variant="outlined"
                      sx={{
                        cursor: 'pointer',
                        transition: 'all 0.3s ease',
                        background: theme.palette.mode === 'dark'
                          ? 'linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)'
                          : 'linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.7) 100%)',
                        backdropFilter: 'blur(10px)',
                        border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                        width: '350px',
                        borderRadius: 3,
                        '&:hover': {
                          transform: 'translateY(-4px)',
                          boxShadow: '0 12px 35px rgba(0,0,0,0.15)',
                          border: `1px solid ${alpha(theme.palette.primary.main, 0.3)}`,
                        }
                      }}
                      onClick={() => navigate('/customer/reservations')}
                    >
                      <CardContent sx={{ p: 3 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                          <Typography variant="subtitle1" fontWeight={600} sx={{ fontSize: '1.1rem' }}>
                            {reservation?.confirmation_number || 'N/A'}
                          </Typography>
                          <Chip
                            label={reservation?.status || 'UNKNOWN'}
                            color={getStatusColor(reservation?.status)}
                            size="small"
                            sx={{
                              fontWeight: 600,
                              fontSize: '0.7rem',
                            }}
                          />
                        </Box>

                        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', mb: 2 }}>
                          <CalendarToday sx={{ fontSize: 18, color: 'primary.main' }} />
                          <Typography variant="body2" color="text.primary" fontWeight={500}>
                            {reservation?.check_in_date
                              ? format(new Date(reservation.check_in_date), 'MMM dd, yyyy')
                              : 'N/A'}
                            {' - '}
                            {reservation?.check_out_date
                              ? format(new Date(reservation.check_out_date), 'MMM dd, yyyy')
                              : 'N/A'}
                          </Typography>
                        </Box>

                        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', mb: 2 }}>
                          <PersonOutline sx={{ fontSize: 18, color: 'primary.main' }} />
                          <Typography variant="body2" color="text.primary" fontWeight={500}>
                            {reservation?.guests || 0} Guest{reservation?.guests !== 1 ? 's' : ''}
                          </Typography>
                        </Box>

                        {reservation?.total_amount != null && reservation.total_amount > 0 && (
                          <Box sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            mt: 2,
                            pt: 2,
                            borderTop: `1px solid ${alpha(theme.palette.divider, 0.1)}`
                          }}>
                            <Typography variant="body2" color="text.secondary">
                              Total Amount
                            </Typography>
                            <Typography variant="h6" color="primary" fontWeight={700}>
                              LKR {reservation.total_amount.toLocaleString()}
                            </Typography>
                          </Box>
                        )}
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>

              {reservations && reservations.length > 6 && (
                <Box sx={{ textAlign: 'center', mt: 4 }}>
                  <Button
                    variant="outlined"
                    size="large"
                    onClick={() => navigate('/customer/reservations')}
                    sx={{
                      borderRadius: 3,
                      px: 4,
                      py: 1.5,
                      fontWeight: 600,
                      border: `2px solid ${alpha(theme.palette.primary.main, 0.2)}`,
                      '&:hover': {
                        border: `2px solid ${theme.palette.primary.main}`,
                        transform: 'translateY(-2px)',
                        boxShadow: '0 8px 25px rgba(102, 126, 234, 0.2)',
                      },
                      transition: 'all 0.3s ease',
                    }}
                  >
                    View All Reservations ({reservations.length})
                  </Button>
                </Box>
              )}
            </>
          )}
      </CollapsibleSection>
    </Box>
  );
};

export default CustomerDashboard;