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
} from '@mui/material';
import {
  MeetingRoom,
  Business,
  Hotel,
  Edit,
  Add,
  Error,
  CheckCircle,
  Info,
  Settings,
  MonetizationOn,
  People,
} from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import {
  createRoom,
  updateRoom,
} from '../../store/slices/roomSlice';
import { fetchProperties } from '../../store/slices/propertySlice';
import toast from 'react-hot-toast';
import FormSection from '../common/forms/FormSection';
import FormField from '../common/forms/FormField';
import FormDialogActions from '../common/forms/FormDialogActions';
import FormDialogAlerts from '../common/forms/FormDialogAlerts';
import FormDialogContent from '../common/forms/FormDialogContent';

const RoomFormDialog = ({ open, onClose, editingRoom = null, onSuccess }) => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const { items: properties } = useSelector((state) => state.properties);

  const [formData, setFormData] = useState({
    property: '',
    room_no: '',
    room_type: 'STANDARD',
    capacity: 1,
    base_rate: 0,
    availability_status: true,
  });

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitSuccess, setSubmitSuccess] = useState(false);

  useEffect(() => {
    if (open) {
      dispatch(fetchProperties());
    }
  }, [open, dispatch]);

  useEffect(() => {
    if (editingRoom) {
      setFormData({
        property: editingRoom?.property?._id || '',
        room_no: editingRoom.room_no || '',
        room_type: editingRoom.room_type || 'STANDARD',
        capacity: editingRoom.capacity || 1,
        base_rate: editingRoom.base_rate || 0,
        availability_status: editingRoom.availability_status ?? true,
      });
    } else {
      setFormData({
        property: '',
        room_no: '',
        room_type: 'STANDARD',
        capacity: 1,
        base_rate: 0,
        availability_status: true,
      });
    }
    setErrors({});
    setSubmitSuccess(false);
  }, [editingRoom, open]);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.property.trim()) {
      newErrors.property = 'Property is required';
    }

    if (!formData.room_no.trim()) {
      newErrors.room_no = 'Room number is required';
    }

    if (formData.capacity < 1) {
      newErrors.capacity = 'Capacity must be at least 1';
    }

    if (formData.base_rate < 0) {
      newErrors.base_rate = 'Base rate cannot be negative';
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
      if (editingRoom) {
        await dispatch(updateRoom({ id: editingRoom._id, data: formData })).unwrap();
        toast.success('Room updated successfully');
        setSubmitSuccess(true);
      } else {
        await dispatch(createRoom(formData)).unwrap();
        toast.success('Room created successfully');
        setSubmitSuccess(true);
      }

      // Call onSuccess callback after a short delay to show success state
      setTimeout(() => {
        onClose();
        if (onSuccess) onSuccess();
      }, 1500);

    } catch (error) {
      const errorMessage = typeof error === 'string' ? error : 'Failed to save room';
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
    if (field === 'capacity') {
      value = parseInt(value) || 1;
    } else if (field === 'base_rate') {
      value = parseFloat(value) || 0;
    }

    setFormData({ ...formData, [field]: value });
    // Clear field-specific error when user starts typing
    if (errors[field]) {
      setErrors({ ...errors, [field]: '' });
    }
  };

  const roomTypes = [
    { value: 'STANDARD', label: 'Standard' },
    { value: 'DELUXE', label: 'Deluxe' },
    { value: 'SUITE', label: 'Suite' },
    { value: 'RESIDENTIAL_SUITE', label: 'Residential Suite' },
    { value: 'EXECUTIVE', label: 'Executive' },
    { value: 'PRESIDENTIAL', label: 'Presidential' },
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
        {editingRoom ? <Edit color="primary" /> : <Add color="primary" />}
        <Box>
          <Typography variant="h6" fontWeight={700}>
            {editingRoom ? 'Edit Room' : 'Add New Room'}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {editingRoom ? 'Update room information' : 'Create a new room in the system'}
          </Typography>
        </Box>
      </DialogTitle>

      <Divider />

      <FormDialogAlerts
        submitSuccess={submitSuccess}
        submitError={errors.submit}
        successMessage={editingRoom ? 'Room updated successfully!' : 'Room created successfully!'}
      />

      <form onSubmit={handleSubmit}>
        <FormDialogContent>
            {/* Basic Information Section */}
            <FormSection
              title="Basic Information"
              icon={Info}
              color="primary"
              defaultExpanded={true}
            >
              <Grid container spacing={2}>
                <FormControl fullWidth error={!!errors.property}>
                  <InputLabel>Property *</InputLabel>
                  <Select
                    value={formData.property}
                    onChange={handleInputChange('property')}
                    label="Property *"
                    disabled={loading || submitSuccess}
                    startAdornment={<Business sx={{ color: 'text.secondary', mr: 1 }} />}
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
                    {properties?.data?.map((property) => (
                      <MenuItem key={property._id} value={property._id}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Business sx={{ fontSize: 16, color: 'primary.main' }} />
                          {property.property_name}
                        </Box>
                      </MenuItem>
                    ))}
                  </Select>
                  {errors.property && (
                    <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 1 }}>
                      {errors.property}
                    </Typography>
                  )}
                </FormControl>
                <FormField
                  label="Room Number"
                  value={formData.room_no}
                  onChange={handleInputChange('room_no')}
                  error={errors.room_no}
                  required
                  fullWidth
                  disabled={loading || submitSuccess}
                  startAdornment={<MeetingRoom sx={{ color: 'text.secondary', mr: 1 }} />}
                />
                <FormControl fullWidth>
                  <InputLabel>Room Type *</InputLabel>
                  <Select
                    value={formData.room_type}
                    onChange={handleInputChange('room_type')}
                    label="Room Type *"
                    disabled={loading || submitSuccess}
                    startAdornment={<Hotel sx={{ color: 'text.secondary', mr: 1 }} />}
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
                    {roomTypes.map((type) => (
                      <MenuItem key={type.value} value={type.value}>
                        <Chip
                          label={type.label}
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
                </FormControl>
                <FormField
                  label="Capacity"
                  type="number"
                  value={formData.capacity}
                  onChange={handleInputChange('capacity')}
                  error={errors.capacity}
                  inputProps={{ min: 1 }}
                  required
                  disabled={loading || submitSuccess}
                  startAdornment={<People sx={{ color: 'text.secondary', mr: 1 }} />}
                />
              </Grid>
            </FormSection>

            {/* Pricing Information Section */}
            <FormSection
              title="Pricing Information"
              icon={MonetizationOn}
              color="success"
              defaultExpanded={true}
            >
              <Grid container spacing={2}>
                <FormField
                  label="Base Rate (LKR)"
                  type="number"
                  value={formData.base_rate}
                  onChange={handleInputChange('base_rate')}
                  error={errors.base_rate}
                  inputProps={{ min: 0, step: 0.01 }}
                  required
                  disabled={loading || submitSuccess}
                  startAdornment={<MonetizationOn sx={{ color: 'text.secondary', mr: 1 }} />}
                />
              </Grid>
            </FormSection>

            {/* Room Settings Section */}
            <FormSection
              title="Room Settings"
              icon={Settings}
              color="warning"
              defaultExpanded={true}
            >
              <Grid container spacing={2}>
                <FormControl fullWidth>
                  <InputLabel>Availability Status</InputLabel>
                  <Select
                    value={formData.availability_status}
                    onChange={(e) => setFormData({ ...formData, availability_status: e.target.value === 'true' })}
                    label="Availability Status"
                    disabled={loading || submitSuccess}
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
                    <MenuItem value={true}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <CheckCircle sx={{ fontSize: 16, color: 'success.main' }} />
                        <Typography>Available</Typography>
                      </Box>
                    </MenuItem>
                    <MenuItem value={false}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Error sx={{ fontSize: 16, color: 'error.main' }} />
                        <Typography>Occupied</Typography>
                      </Box>
                    </MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </FormSection>
        </FormDialogContent>

        <FormDialogActions
          onCancel={handleClose}
          loading={loading}
          submitSuccess={submitSuccess}
          submitIcon={editingRoom ? <Edit /> : <Add />}
          submitText={editingRoom ? 'Update Room' : 'Create Room'}
          disabled={submitSuccess}
        />
      </form>
    </Dialog>
  );
};

export default RoomFormDialog;