import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  useTheme,
  alpha,
  Box,
  Typography,
  Divider,
  Alert,
  Grid,
  Chip,
  Card,
  CardContent,
} from '@mui/material';
import {
  Event,
  Person,
  Hotel,
  Edit,
  Add,
  Error,
  CheckCircle,
  CalendarToday,
  Info,
  Schedule,
  Notes,
} from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import {
  updateReservation,
} from '../../store/slices/reservationSlice';
import { fetchRooms } from '../../store/slices/roomSlice';
import { fetchCustomers } from '../../store/slices/customerSlice';
import toast from 'react-hot-toast';
import FormSection from '../common/forms/FormSection';
import FormField from '../common/forms/FormField';
import FormDialogActions from '../common/forms/FormDialogActions';
import FormDialogAlerts from '../common/forms/FormDialogAlerts';
import FormDialogContent from '../common/forms/FormDialogContent';

const ReservationFormDialog = ({ open, onClose, editingReservation = null, onSuccess }) => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const { items: rooms } = useSelector((state) => state.rooms);

  const [formData, setFormData] = useState({
    status: '',
    checkInDate: '',
    checkOutDate: '',
    guests: 1,
    specialRequests: '',
  });

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitSuccess, setSubmitSuccess] = useState(false);

  useEffect(() => {
    if (open) {
      dispatch(fetchRooms());
      dispatch(fetchCustomers());
    }
  }, [open, dispatch]);

  useEffect(() => {
    if (editingReservation) {
      setFormData({
        status: editingReservation.status || '',
        checkInDate: editingReservation.check_in_date ? editingReservation.check_in_date.split('T')[0] : '',
        checkOutDate: editingReservation.check_out_date ? editingReservation.check_out_date.split('T')[0] : '',
        guests: editingReservation.guests || 1,
        specialRequests: editingReservation.special_requests || '',
      });
    } else {
      setFormData({
        status: '',
        checkInDate: '',
        checkOutDate: '',
        guests: 1,
        specialRequests: '',
      });
    }
    setErrors({});
    setSubmitSuccess(false);
  }, [editingReservation, open]);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.status.trim()) {
      newErrors.status = 'Status is required';
    }

    if (!formData.checkInDate) {
      newErrors.checkInDate = 'Check-in date is required';
    }

    if (!formData.checkOutDate) {
      newErrors.checkOutDate = 'Check-out date is required';
    }

    if (formData.checkInDate && formData.checkOutDate) {
      const checkIn = new Date(formData.checkInDate);
      const checkOut = new Date(formData.checkOutDate);

      if (checkOut <= checkIn) {
        newErrors.checkOutDate = 'Check-out date must be after check-in date';
      }
    }

    if (formData.guests < 1) {
      newErrors.guests = 'Number of guests must be at least 1';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setErrors({});

    try {
      await dispatch(updateReservation({
        id: editingReservation._id,
        data: {
          status: formData.status,
          check_in_date: formData.checkInDate,
          check_out_date: formData.checkOutDate,
          guests: formData.guests,
          special_requests: formData.specialRequests,
        }
      })).unwrap();

      toast.success('Reservation updated successfully');
      setSubmitSuccess(true);

      // Call onSuccess callback after a short delay to show success state
      setTimeout(() => {
        onClose();
        if (onSuccess) onSuccess();
      }, 1500);

    } catch (error) {
      const errorMessage = typeof error === 'string' ? error : 'Failed to update reservation';
      toast.error(errorMessage);
      setErrors({ submit: errorMessage });
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (!loading) {
      onClose();
    }
  };

  const handleInputChange = (field) => (e) => {
    let value = e.target.value;

    // Handle number fields
    if (field === 'guests') {
      value = parseInt(value) || 1;
    }

    setFormData({ ...formData, [field]: value });
    // Clear field-specific error when user starts typing
    if (errors[field]) {
      setErrors({ ...errors, [field]: '' });
    }
  };

  const getRoomDetails = (roomId) => {
    return rooms?.data?.find(room => room._id === roomId) || {};
  };

  const reservationStatuses = [
    { value: 'PENDING', label: 'Pending' },
    { value: 'CONFIRMED', label: 'Confirmed' },
    { value: 'GUARANTEED', label: 'Guaranteed' },
    { value: 'CHECKED_IN', label: 'Checked In' },
    { value: 'CHECKED_OUT', label: 'Checked Out' },
    { value: 'CANCELLED', label: 'Cancelled' },
    { value: 'NO_SHOW', label: 'No Show' },
  ];


  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="md"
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
          minHeight: '600px',
        }
      }}
    >
      <DialogTitle sx={{
        fontWeight: 700,
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        pb: 1
      }}>
        {editingReservation ? <Edit color="primary" /> : <Add color="primary" />}
        <Box>
          <Typography variant="h6" fontWeight={700}>
            {editingReservation ? 'Edit Reservation' : 'Add New Reservation'}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {editingReservation ? 'Update reservation information and status' : 'Create a new reservation in the system'}
          </Typography>
        </Box>
      </DialogTitle>

      <Divider />

      <FormDialogAlerts
        submitSuccess={submitSuccess}
        submitError={errors.submit}
        successMessage="Reservation updated successfully!"
      />

      <form onSubmit={handleSubmit}>
        <FormDialogContent>
          {editingReservation && (
            <Box sx={{ mb: 3 }}>
              <Alert
                severity="info"
                icon={<Event />}
                sx={{
                  borderRadius: 2,
                  backdropFilter: 'blur(10px)',
                  '& .MuiAlert-message': {
                    width: '100%',
                  }
                }}
              >
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  <Typography variant="body2" fontWeight={600}>
                    Confirmation #: {editingReservation.confirmation_number}
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Person sx={{ fontSize: 16, color: 'primary.main' }} />
                      <Typography variant="body2">
                        {editingReservation.customer?.first_name} {editingReservation.customer?.last_name}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Hotel sx={{ fontSize: 16, color: 'primary.main' }} />
                      <Typography variant="body2">
                        Room: {getRoomDetails(editingReservation.rooms?.[0])?.room_no || 'N/A'}
                      </Typography>
                    </Box>
                  </Box>
                </Box>
              </Alert>
            </Box>
          )}

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            {/* Status Section */}
            <FormSection
              title="Reservation Status"
              icon={Info}
              color="primary"
              defaultExpanded={true}
            >
              <Grid container spacing={2}>
                <FormControl fullWidth error={!!errors.status}>
                  <InputLabel>Status *</InputLabel>
                  <Select
                    value={formData.status}
                    onChange={handleInputChange('status')}
                    label="Status *"
                    disabled={loading || submitSuccess}
                    startAdornment={<Event sx={{ color: 'text.secondary', mr: 1 }} />}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2,
                        background: alpha(theme.palette.background.paper, 0.8),
                        transition: 'all 0.3s ease',
                        '&:hover': {
                          background: alpha(theme.palette.background.paper, 0.9),
                          '& .MuiOutlinedInput-notchedOutline': {
                            borderColor: theme.palette.primary.main,
                          }
                        },
                        '&.Mui-focused': {
                          background: alpha(theme.palette.background.paper, 0.9),
                          boxShadow: `0 0 0 2px ${alpha(theme.palette.primary.main, 0.2)}`,
                        }
                      }
                    }}
                  >
                    {reservationStatuses.map((status) => (
                      <MenuItem key={status.value} value={status.value}>
                        <Chip
                          label={status.label}
                          size="small"
                          sx={{
                            background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.1)} 0%, ${alpha(theme.palette.primary.main, 0.05)} 100%)`,
                            color: 'primary.main',
                            fontWeight: 500
                          }}
                        />
                      </MenuItem>
                    ))}
                  </Select>
                  {errors.status && (
                    <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 1 }}>
                      {errors.status}
                    </Typography>
                  )}
                </FormControl>
              </Grid>
            </FormSection>

            {/* Dates Section */}
            <FormSection
              title="Stay Dates"
              icon={Schedule}
              color="success"
              defaultExpanded={true}
            >
              <Grid container spacing={2}>
                <FormField
                  label="Check-In Date"
                  type="date"
                  value={formData.checkInDate}
                  onChange={handleInputChange('checkInDate')}
                  error={errors.checkInDate}
                  required
                  disabled={loading || submitSuccess}
                  startAdornment={<CalendarToday sx={{ color: 'text.secondary', mr: 1 }} />}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormField
                  label="Check-Out Date"
                  type="date"
                  value={formData.checkOutDate}
                  onChange={handleInputChange('checkOutDate')}
                  error={errors.checkOutDate}
                  required
                  disabled={loading || submitSuccess}
                  startAdornment={<CalendarToday sx={{ color: 'text.secondary', mr: 1 }} />}
                />
              </Grid>
            </FormSection>

            {/* Details Section */}
            <FormSection
              title="Guest Details"
              icon={Notes}
              color="info"
              defaultExpanded={true}
            >
              <Grid container spacing={2}>
                <FormField
                  label="Number of Guests"
                  type="number"
                  value={formData.guests}
                  onChange={handleInputChange('guests')}
                  error={errors.guests}
                  inputProps={{ min: 1 }}
                  required
                  disabled={loading || submitSuccess}
                  startAdornment={<Person sx={{ color: 'text.secondary', mr: 1 }} />}
                />
                <FormField
                  label="Special Requests"
                  value={formData.specialRequests}
                  onChange={handleInputChange('specialRequests')}
                  disabled={loading || submitSuccess}
                  multiline
                  rows={4}
                  placeholder="Any special requests or notes..."
                  startAdornment={<Notes sx={{ color: 'text.secondary', mr: 1, mt: 1 }} />}
                />
              </Grid>
            </FormSection>
          </Box>
        </FormDialogContent>

        <FormDialogActions
          onCancel={handleClose}
          loading={loading}
          submitSuccess={submitSuccess}
          submitIcon={editingReservation ? <Edit /> : <Add />}
          submitText={editingReservation ? 'Update Reservation' : 'Create Reservation'}
          disabled={submitSuccess}
        />
      </form>
    </Dialog>
  );
};

export default ReservationFormDialog;