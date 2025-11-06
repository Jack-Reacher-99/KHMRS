import { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Chip,
  Button,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
  Alert,
  Paper,
  IconButton,
  Tooltip,
  alpha,
  useTheme
} from '@mui/material';
import {
  CalendarToday,
  PersonOutline,
  LocationOn,
  Cancel,
  Visibility,
  Event,
  Hotel,
  Schedule,
  History,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { reservationService } from '../../services/reservationService';
import { format, isPast, isFuture } from 'date-fns';
import { toast } from 'react-hot-toast';
import {
  PageHeader,
  CollapsibleSection,
} from '../admin/common';

const MyReservations = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const { user } = useAuthStore();
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedReservation, setSelectedReservation] = useState(null);
  const [cancelDialog, setCancelDialog] = useState({ open: false, reservation: null });
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    if (user?._id) {
      fetchReservations();
    }
  }, [user]);

  const fetchReservations = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await reservationService.getReservationsByUserId(user._id);
      if (response?.success) {
        setReservations(response.data || []);
      } else {
        setError(response?.message || 'Failed to load reservations');
      }
    } catch (err) {
      console.error('Error fetching reservations:', err);
      setError(err.response?.data?.message || 'Failed to load reservations');
      toast.error('Failed to load reservations');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelReservation = async () => {
    if (!cancelDialog.reservation?._id) {
      toast.error('Invalid reservation');
      return;
    }

    setCancelling(true);
    try {
      const response = await reservationService.deleteReservation(cancelDialog.reservation._id);
      if (response?.success) {
        toast.success('Reservation cancelled successfully');
        setCancelDialog({ open: false, reservation: null });
        fetchReservations();
      } else {
        toast.error(response?.message || 'Failed to cancel reservation');
      }
    } catch (err) {
      console.error('Error cancelling reservation:', err);
      toast.error(err.response?.data?.message || 'Failed to cancel reservation');
    } finally {
      setCancelling(false);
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

  const canCancelReservation = (reservation) => {
    if (!reservation) return false;
    const validStatuses = ['PENDING', 'CONFIRMED', 'GUARANTEED'];
    const checkInDate = reservation.check_in_date ? new Date(reservation.check_in_date) : null;
    return (
      validStatuses.includes(reservation.status) &&
      checkInDate &&
      isFuture(checkInDate)
    );
  };

  const filterReservations = (status) => {
    if (!Array.isArray(reservations)) return [];
    if (status === 'upcoming') {
      return reservations.filter(r =>
        ['PENDING', 'CONFIRMED', 'GUARANTEED'].includes(r?.status) &&
        r.check_in_date &&
        isFuture(new Date(r.check_in_date))
      );
    } else if (status === 'active') {
      return reservations.filter(r => r?.status === 'CHECKED_IN');
    } else if (status === 'past') {
      return reservations.filter(r =>
        r?.status === 'CHECKED_OUT' ||
        (r.check_out_date && isPast(new Date(r.check_out_date)))
      );
    }
    return reservations;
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

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert
          severity="error"
          sx={{
            mb: 2,
            borderRadius: 3,
            backdropFilter: 'blur(10px)',
          }}
        >
          {error}
        </Alert>
        <Button
          variant="contained"
          onClick={fetchReservations}
          sx={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            borderRadius: 3,
            px: 4,
            fontWeight: 600,
            boxShadow: '0 8px 25px rgba(102, 126, 234, 0.3)',
            '&:hover': {
              transform: 'translateY(-2px)',
              boxShadow: '0 12px 35px rgba(102, 126, 234, 0.4)',
            },
            transition: 'all 0.3s ease',
          }}
        >
          Retry
        </Button>
      </Box>
    );
  }

  const upcomingReservations = filterReservations('upcoming');
  const activeReservations = filterReservations('active');
  const pastReservations = filterReservations('past');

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
        title="My Reservations"
        subtitle="View and manage your hotel reservations"
      />

      {/* Empty State */}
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
            boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
          }}
        >
          <Event sx={{ fontSize: 80, color: 'text.disabled', mb: 3, opacity: 0.5 }} />
          <Typography variant="h5" color="text.secondary" gutterBottom sx={{ fontWeight: 600 }}>
            No reservations found
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 4, maxWidth: 400, mx: 'auto' }}>
            You haven't made any reservations yet. Start by booking a comfortable stay with us!
          </Typography>
          <Button
            variant="contained"
            size="large"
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
          {/* Upcoming Reservations */}
          {upcomingReservations.length > 0 && (
            <CollapsibleSection
              title={`Upcoming Reservations (${upcomingReservations.length})`}
              variant="primary"
              defaultExpanded={true}
            >
              <Grid container spacing={3}>
                {upcomingReservations.map((reservation) => (
                  <Grid item xs={12} md={6} lg={4} key={reservation?._id || Math.random()}>
                    <ReservationCard
                      reservation={reservation}
                      getStatusColor={getStatusColor}
                      canCancelReservation={canCancelReservation}
                      onView={setSelectedReservation}
                      onCancel={(res) => setCancelDialog({ open: true, reservation: res })}
                    />
                  </Grid>
                ))}
              </Grid>
            </CollapsibleSection>
          )}

          {/* Active Reservations */}
          {activeReservations.length > 0 && (
            <CollapsibleSection
              title={`Active Stays (${activeReservations.length})`}
              variant="success"
              defaultExpanded={true}
            >
              <Grid container spacing={3}>
                {activeReservations.map((reservation) => (
                  <Grid item xs={12} md={6} lg={4} key={reservation?._id || Math.random()}>
                    <ReservationCard
                      reservation={reservation}
                      getStatusColor={getStatusColor}
                      canCancelReservation={canCancelReservation}
                      onView={setSelectedReservation}
                      onCancel={(res) => setCancelDialog({ open: true, reservation: res })}
                    />
                  </Grid>
                ))}
              </Grid>
            </CollapsibleSection>
          )}

          {/* Past Reservations */}
          {pastReservations.length > 0 && (
            <CollapsibleSection
              title={`Past Reservations (${pastReservations.length})`}
              variant="info"
              defaultExpanded={false}
            >
              <Grid container spacing={3}>
                {pastReservations.map((reservation) => (
                  <Grid item xs={12} md={6} lg={4} key={reservation?._id || Math.random()}>
                    <ReservationCard
                      reservation={reservation}
                      getStatusColor={getStatusColor}
                      canCancelReservation={canCancelReservation}
                      onView={setSelectedReservation}
                      onCancel={(res) => setCancelDialog({ open: true, reservation: res })}
                    />
                  </Grid>
                ))}
              </Grid>
            </CollapsibleSection>
          )}
        </>
      )}

      {/* Reservation Details Dialog */}
      <Dialog
        open={!!selectedReservation}
        onClose={() => setSelectedReservation(null)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            background: theme.palette.mode === 'dark'
              ? 'linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)'
              : 'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.9) 100%)',
            backdropFilter: 'blur(20px)',
            border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
            boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
          }
        }}
      >
        {selectedReservation && (
          <>
            <DialogTitle sx={{ pb: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="h6" fontWeight={700}>Reservation Details</Typography>
                <Chip
                  label={selectedReservation.status || 'UNKNOWN'}
                  color={getStatusColor(selectedReservation.status)}
                  size="small"
                  sx={{
                    fontWeight: 600,
                    fontSize: '0.7rem',
                  }}
                />
              </Box>
            </DialogTitle>
            <DialogContent>
              <Box sx={{ py: 1 }}>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  Confirmation Number
                </Typography>
                <Typography variant="h6" fontWeight={600} sx={{ mb: 3, color: 'primary.main' }}>
                  {selectedReservation.confirmation_number || 'N/A'}
                </Typography>

                <Divider sx={{ my: 3, borderColor: alpha(theme.palette.divider, 0.1) }} />

                <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Check-in Date
                    </Typography>
                    <Typography variant="body1" fontWeight={500}>
                      {selectedReservation.check_in_date
                        ? format(new Date(selectedReservation.check_in_date), 'EEEE, MMMM dd, yyyy')
                        : 'N/A'}
                    </Typography>
                  </Box>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Check-out Date
                    </Typography>
                    <Typography variant="body1" fontWeight={500}>
                      {selectedReservation.check_out_date
                        ? format(new Date(selectedReservation.check_out_date), 'EEEE, MMMM dd, yyyy')
                        : 'N/A'}
                    </Typography>
                  </Box>
                </Box>

                <Divider sx={{ my: 3, borderColor: alpha(theme.palette.divider, 0.1) }} />

                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  Number of Guests
                </Typography>
                <Typography variant="body1" fontWeight={500} sx={{ mb: 3 }}>
                  {selectedReservation.guests || 0} Guest{selectedReservation.guests !== 1 ? 's' : ''}
                </Typography>

                {selectedReservation.special_requests && (
                  <>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Special Requests
                    </Typography>
                    <Typography variant="body1" sx={{ mb: 3, fontStyle: 'italic' }}>
                      {selectedReservation.special_requests}
                    </Typography>
                  </>
                )}

                {selectedReservation.total_amount != null && selectedReservation.total_amount > 0 && (
                  <>
                    <Divider sx={{ my: 3, borderColor: alpha(theme.palette.divider, 0.1) }} />
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Total Amount
                    </Typography>
                    <Typography variant="h4" color="primary" fontWeight={700}>
                      LKR {selectedReservation.total_amount.toLocaleString()}
                    </Typography>
                  </>
                )}
              </Box>
            </DialogContent>
            <DialogActions sx={{ p: 3, pt: 0 }}>
              <Button
                onClick={() => setSelectedReservation(null)}
                sx={{
                  borderRadius: 2,
                  px: 3,
                  fontWeight: 600,
                }}
              >
                Close
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* Cancel Confirmation Dialog */}
      <Dialog
        open={cancelDialog.open}
        onClose={() => !cancelling && setCancelDialog({ open: false, reservation: null })}
        PaperProps={{
          sx: {
            borderRadius: 3,
            background: theme.palette.mode === 'dark'
              ? 'linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)'
              : 'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.9) 100%)',
            backdropFilter: 'blur(20px)',
            border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
            boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
          }
        }}
      >
        <DialogTitle sx={{ fontWeight: 700 }}>Cancel Reservation</DialogTitle>
        <DialogContent>
          <Typography sx={{ mb: 2 }}>
            Are you sure you want to cancel reservation{' '}
            <strong style={{ color: theme.palette.primary.main }}>
              {cancelDialog.reservation?.confirmation_number}
            </strong>?
          </Typography>
          <Alert
            severity="warning"
            sx={{
              mt: 2,
              borderRadius: 2,
              backdropFilter: 'blur(10px)',
            }}
          >
            This action cannot be undone. Please check the cancellation policy.
          </Alert>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 0 }}>
          <Button
            onClick={() => setCancelDialog({ open: false, reservation: null })}
            disabled={cancelling}
            sx={{
              borderRadius: 2,
              px: 3,
              fontWeight: 600,
            }}
          >
            Keep Reservation
          </Button>
          <Button
            onClick={handleCancelReservation}
            color="error"
            variant="contained"
            disabled={cancelling}
            sx={{
              borderRadius: 2,
              px: 3,
              fontWeight: 600,
              background: 'linear-gradient(135deg, #f44336 0%, #d32f2f 100%)',
              boxShadow: '0 4px 15px rgba(244, 67, 54, 0.3)',
              '&:hover': {
                background: 'linear-gradient(135deg, #d32f2f 0%, #c62828 100%)',
                boxShadow: '0 6px 20px rgba(244, 67, 54, 0.4)',
              },
            }}
          >
            {cancelling ? <CircularProgress size={20} /> : 'Cancel Reservation'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

// Reservation Card Component
const ReservationCard = ({ reservation, getStatusColor, canCancelReservation, onView, onCancel }) => {
  const theme = useTheme();

  if (!reservation) return null;

  return (
    <Card
      elevation={0}
      sx={{
        height: '100%',
        display: 'flex',
        width: '18vw',
        flexDirection: 'column',
        background: theme.palette.mode === 'dark'
          ? 'linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)'
          : 'linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.7) 100%)',
        backdropFilter: 'blur(10px)',
        border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
        borderRadius: 3,
        transition: 'all 0.3s ease',
        '&:hover': {
          transform: 'translateY(-8px)',
          boxShadow: '0 20px 40px rgba(0,0,0,0.15)',
          border: `1px solid ${alpha(theme.palette.primary.main, 0.3)}`,
        }
      }}
    >
      <CardContent sx={{ flexGrow: 1, py: 1, px: 2 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}>
          <Typography variant="h6" fontWeight={700} sx={{ fontSize: '1.1rem' }}>
            {reservation.confirmation_number || 'N/A'}
          </Typography>
          <Chip
            label={reservation.status || 'UNKNOWN'}
            color={getStatusColor(reservation.status)}
            size="small"
            sx={{
              fontWeight: 600,
              fontSize: '0.7rem',
            }}
          />
        </Box>

        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', mb: 2 }}>
          <CalendarToday sx={{ fontSize: 20, color: 'primary.main' }} />
          <Typography variant="body2" color="text.primary" fontWeight={500}>
            {reservation.check_in_date
              ? format(new Date(reservation.check_in_date), 'MMM dd')
              : 'N/A'}
            {' - '}
            {reservation.check_out_date
              ? format(new Date(reservation.check_out_date), 'MMM dd, yyyy')
              : 'N/A'}
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', mb: 3 }}>
          <PersonOutline sx={{ fontSize: 20, color: 'primary.main' }} />
          <Typography variant="body2" color="text.primary" fontWeight={500}>
            {reservation.guests || 0} Guest{reservation.guests !== 1 ? 's' : ''}
          </Typography>
        </Box>

        {reservation.total_amount != null && reservation.total_amount > 0 && (
          <Typography variant="h5" color="primary" fontWeight={700}>
            LKR {reservation.total_amount.toLocaleString()}
          </Typography>
        )}
      </CardContent>

      <Divider sx={{ borderColor: alpha(theme.palette.divider, 0.1) }} />

      <Box sx={{ p: 2, display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
        <Tooltip title="View Details">
          <IconButton
            size="small"
            color="primary"
            onClick={() => onView(reservation)}
            sx={{
              bgcolor: alpha(theme.palette.primary.main, 0.1),
              '&:hover': {
                bgcolor: alpha(theme.palette.primary.main, 0.2),
                transform: 'scale(1.1)',
              },
              transition: 'all 0.2s ease',
            }}
          >
            <Visibility fontSize="small" />
          </IconButton>
        </Tooltip>
        {canCancelReservation(reservation) && (
          <Tooltip title="Cancel Reservation">
            <IconButton
              size="small"
              color="error"
              onClick={() => onCancel(reservation)}
              sx={{
                bgcolor: alpha(theme.palette.error.main, 0.1),
                '&:hover': {
                  bgcolor: alpha(theme.palette.error.main, 0.2),
                  transform: 'scale(1.1)',
                },
                transition: 'all 0.2s ease',
              }}
            >
              <Cancel fontSize="small" />
            </IconButton>
          </Tooltip>
        )}
      </Box>
    </Card>
  );
};

export default MyReservations;