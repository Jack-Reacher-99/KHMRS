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
  Email,
  Phone,
  LocationOn,
  Public,
  Edit,
  Add,
  Error,
  CheckCircle,
  BusinessCenter,
  Info,
  ContactMail,
  Place,
  Description,
} from '@mui/icons-material';
import { useDispatch } from 'react-redux';
import {
  createTravelCompany,
  updateTravelCompany,
} from '../../store/slices/travelCompanySlice';
import toast from 'react-hot-toast';
import FormSection from '../common/forms/FormSection';
import FormField from '../common/forms/FormField';
import FormDialogActions from '../common/forms/FormDialogActions';
import FormDialogAlerts from '../common/forms/FormDialogAlerts';
import FormDialogContent from '../common/forms/FormDialogContent';

const TravelCompanyFormDialog = ({ open, onClose, editingCompany = null, onSuccess }) => {
  const theme = useTheme();
  const dispatch = useDispatch();

  const [formData, setFormData] = useState({
    name: '',
    contactPerson: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    country: '',
    licenseNumber: '',
    description: '',
  });

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitSuccess, setSubmitSuccess] = useState(false);

  useEffect(() => {
    if (editingCompany) {
      setFormData({
        name: editingCompany.name || '',
        contactPerson: editingCompany.contactPerson || '',
        email: editingCompany.email || '',
        phone: editingCompany.phone || '',
        address: editingCompany.address || '',
        city: editingCompany.city || '',
        country: editingCompany.country || '',
        licenseNumber: editingCompany.licenseNumber || '',
        description: editingCompany.description || '',
      });
    } else {
      setFormData({
        name: '',
        contactPerson: '',
        email: '',
        phone: '',
        address: '',
        city: '',
        country: '',
        licenseNumber: '',
        description: '',
      });
    }
    setErrors({});
    setSubmitSuccess(false);
  }, [editingCompany, open]);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Company name is required';
    }

    if (!formData.contactPerson.trim()) {
      newErrors.contactPerson = 'Contact person is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^\+?[\d\s\-\(\)]+$/.test(formData.phone)) {
      newErrors.phone = 'Phone number is invalid';
    }

    if (!formData.address.trim()) {
      newErrors.address = 'Address is required';
    }

    if (!formData.city.trim()) {
      newErrors.city = 'City is required';
    }

    if (!formData.country.trim()) {
      newErrors.country = 'Country is required';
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
      if (editingCompany) {
        await dispatch(updateTravelCompany({ id: editingCompany._id, data: formData })).unwrap();
        toast.success('Travel company updated successfully');
        setSubmitSuccess(true);
      } else {
        await dispatch(createTravelCompany(formData)).unwrap();
        toast.success('Travel company created successfully');
        setSubmitSuccess(true);
      }

      // Call onSuccess callback after a short delay to show success state
      setTimeout(() => {
        onClose();
        if (onSuccess) onSuccess();
      }, 1500);

    } catch (error) {
      const errorMessage = typeof error === 'string' ? error : 'Failed to save travel company';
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
    const value = e.target.value;
    setFormData({ ...formData, [field]: value });
    // Clear field-specific error when user starts typing
    if (errors[field]) {
      setErrors({ ...errors, [field]: '' });
    }
  };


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
        {editingCompany ? <Edit color="primary" /> : <Add color="primary" />}
        <Box>
          <Typography variant="h6" fontWeight={700}>
            {editingCompany ? 'Edit Travel Company' : 'Add New Travel Company'}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {editingCompany ? 'Update company information' : 'Register a new travel company in the system'}
          </Typography>
        </Box>
      </DialogTitle>

      <Divider />

      <FormDialogAlerts
        submitSuccess={submitSuccess}
        submitError={errors.submit}
        successMessage={`Travel company ${editingCompany ? 'updated' : 'created'} successfully!`}
      />

      <form onSubmit={handleSubmit}>
        <FormDialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            {/* Basic Information Section */}
            <FormSection
              title="Basic Information"
              icon={Info}
              color="primary"
              defaultExpanded={true}
            >
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <FormField
                    label="Company Name"
                    value={formData.name}
                    onChange={handleInputChange('name')}
                    error={errors.name}
                    required
                    disabled={loading || submitSuccess}
                    startAdornment={<Business sx={{ color: 'text.secondary', mr: 1 }} />}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <FormField
                    label="Contact Person"
                    value={formData.contactPerson}
                    onChange={handleInputChange('contactPerson')}
                    error={errors.contactPerson}
                    required
                    disabled={loading || submitSuccess}
                  />
                </Grid>
              </Grid>
            </FormSection>

            {/* Contact Information Section */}
            <FormSection
              title="Contact Information"
              icon={ContactMail}
              color="info"
              defaultExpanded={true}
            >
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <FormField
                    label="Email"
                    type="email"
                    value={formData.email}
                    onChange={handleInputChange('email')}
                    error={errors.email}
                    required
                    disabled={loading || submitSuccess}
                    startAdornment={<Email sx={{ color: 'text.secondary', mr: 1 }} />}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <FormField
                    label="Phone Number"
                    value={formData.phone}
                    onChange={handleInputChange('phone')}
                    error={errors.phone}
                    required
                    disabled={loading || submitSuccess}
                    startAdornment={<Phone sx={{ color: 'text.secondary', mr: 1 }} />}
                  />
                </Grid>
              </Grid>
            </FormSection>

            {/* Location Information Section */}
            <FormSection
              title="Location Information"
              icon={Place}
              color="success"
              defaultExpanded={true}
            >
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <FormField
                    label="Address"
                    value={formData.address}
                    onChange={handleInputChange('address')}
                    error={errors.address}
                    required
                    disabled={loading || submitSuccess}
                    startAdornment={<LocationOn sx={{ color: 'text.secondary', mr: 1 }} />}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <FormField
                    label="City"
                    value={formData.city}
                    onChange={handleInputChange('city')}
                    error={errors.city}
                    required
                    disabled={loading || submitSuccess}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <FormField
                    label="Country"
                    value={formData.country}
                    onChange={handleInputChange('country')}
                    error={errors.country}
                    required
                    disabled={loading || submitSuccess}
                    startAdornment={<Public sx={{ color: 'text.secondary', mr: 1 }} />}
                  />
                </Grid>
              </Grid>
            </FormSection>

            {/* Additional Information Section */}
            <FormSection
              title="Additional Information"
              icon={Description}
              color="warning"
              defaultExpanded={true}
            >
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <FormField
                    label="License Number"
                    value={formData.licenseNumber}
                    onChange={handleInputChange('licenseNumber')}
                    disabled={loading || submitSuccess}
                    placeholder="Company license number"
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <FormField
                    label="Description"
                    value={formData.description}
                    onChange={handleInputChange('description')}
                    disabled={loading || submitSuccess}
                    placeholder="Brief description of the company"
                  />
                </Grid>
              </Grid>
            </FormSection>
          </Box>
        </FormDialogContent>

        <FormDialogActions
          onCancel={handleClose}
          loading={loading}
          submitSuccess={submitSuccess}
          submitIcon={editingCompany ? <Edit /> : <BusinessCenter />}
          submitText={editingCompany ? 'Update Company' : 'Create Company'}
          disabled={submitSuccess}
        />
      </form>
    </Dialog>
  );
};

export default TravelCompanyFormDialog;