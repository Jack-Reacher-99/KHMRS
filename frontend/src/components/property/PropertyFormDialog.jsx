import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  useTheme,
  alpha,
  Box,
  Typography,
  Divider,
  Alert,
  Grid,
} from '@mui/material';
import {
  Business,
  LocationOn,
  Phone,
  Edit,
  Add,
  Error,
  CheckCircle,
  Info,
  ContactPhone,
} from '@mui/icons-material';
import { useDispatch } from 'react-redux';
import {
  createProperty,
  updateProperty,
} from '../../store/slices/propertySlice';
import toast from 'react-hot-toast';
import FormSection from '../common/forms/FormSection';
import FormField from '../common/forms/FormField';
import FormDialogActions from '../common/forms/FormDialogActions';
import FormDialogAlerts from '../common/forms/FormDialogAlerts';
import FormDialogContent from '../common/forms/FormDialogContent';

const PropertyFormDialog = ({ open, onClose, editingProperty = null, onSuccess }) => {
  const theme = useTheme();
  const dispatch = useDispatch();

  const [formData, setFormData] = useState({
    property_name: '',
    contact_no: '',
    location: '',
  });

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitSuccess, setSubmitSuccess] = useState(false);

  useEffect(() => {
    if (editingProperty) {
      setFormData({
        property_name: editingProperty.property_name || '',
        contact_no: editingProperty.contact_no || '',
        location: editingProperty.location || '',
      });
    } else {
      setFormData({
        property_name: '',
        contact_no: '',
        location: '',
      });
    }
    setErrors({});
    setSubmitSuccess(false);
  }, [editingProperty, open]);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.property_name.trim()) {
      newErrors.property_name = 'Property name is required';
    }

    if (!formData.contact_no.trim()) {
      newErrors.contact_no = 'Contact number is required';
    } else if (!/^\+?[\d\s\-\(\)]+$/.test(formData.contact_no)) {
      newErrors.contact_no = 'Please enter a valid contact number';
    }

    if (!formData.location.trim()) {
      newErrors.location = 'Location is required';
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
      if (editingProperty) {
        await dispatch(updateProperty({ id: editingProperty._id, data: formData })).unwrap();
        toast.success('Property updated successfully');
        setSubmitSuccess(true);
      } else {
        await dispatch(createProperty(formData)).unwrap();
        toast.success('Property created successfully');
        setSubmitSuccess(true);
      }

      // Call onSuccess callback after a short delay to show success state
      setTimeout(() => {
        onClose();
        if (onSuccess) onSuccess();
      }, 1500);

    } catch (error) {
      const errorMessage = typeof error === 'string' ? error : 'Failed to save property';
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
    setFormData({ ...formData, [field]: e.target.value });
    // Clear field-specific error when user starts typing
    if (errors[field]) {
      setErrors({ ...errors, [field]: '' });
    }
  };


  return (
    <Dialog
      open={open}
      onClose={handleClose}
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
          minHeight: '500px',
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
        {editingProperty ? <Edit color="primary" /> : <Add color="primary" />}
        <Box>
          <Typography variant="h6" fontWeight={700}>
            {editingProperty ? 'Edit Property' : 'Add New Property'}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {editingProperty ? 'Update property information' : 'Create a new property in the system'}
          </Typography>
        </Box>
      </DialogTitle>

      <Divider />

      <FormDialogAlerts
        submitSuccess={submitSuccess}
        submitError={errors.submit}
        successMessage={editingProperty ? 'Property updated successfully!' : 'Property created successfully!'}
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
                  <FormField
                    label="Property Name"
                    value={formData.property_name}
                    onChange={handleInputChange('property_name')}
                    error={errors.property_name}
                    required
                    disabled={loading || submitSuccess}
                    startAdornment={<Business sx={{ color: 'text.secondary', mr: 1 }} />}
                  /> 
              </Grid>
            </FormSection>

            {/* Contact Information Section */}
            <FormSection
              title="Contact Information"
              icon={ContactPhone}
              color="info"
              defaultExpanded={true}
            >
              <Grid container spacing={2}> 
                  <FormField
                    label="Contact Number"
                    value={formData.contact_no}
                    onChange={handleInputChange('contact_no')}
                    error={errors.contact_no}
                    required
                    disabled={loading || submitSuccess}
                    startAdornment={<Phone sx={{ color: 'text.secondary', mr: 1 }} />}
                  />  
                  <FormField
                    label="Location"
                    value={formData.location}
                    onChange={handleInputChange('location')}
                    error={errors.location}
                    required 
                    fullWidth
                    disabled={loading || submitSuccess}
                    multiline
                    rows={4}
                    placeholder="Enter detailed property location address..."
                    startAdornment={<LocationOn sx={{ color: 'text.secondary', mr: 1, mt: 1 }} />}
                  /> 
              </Grid>
            </FormSection>
        </FormDialogContent>

        <FormDialogActions
          onCancel={handleClose}
          loading={loading}
          submitSuccess={submitSuccess}
          submitIcon={editingProperty ? <Edit /> : <Add />}
          submitText={editingProperty ? 'Update Property' : 'Create Property'}
          disabled={submitSuccess}
        />
      </form>
    </Dialog>
  );
};

export default PropertyFormDialog;