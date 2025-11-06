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
import { Person, Email, Phone, CreditCard, Edit, Add, Error, CheckCircle, PersonAdd, Info, ContactMail, Home } from '@mui/icons-material';
import { useDispatch } from 'react-redux';
import {
  createCustomer,
  updateCustomer,
} from '../../store/slices/customerSlice';
import toast from 'react-hot-toast';
import FormSection from '../common/forms/FormSection';
import FormField from '../common/forms/FormField';
import FormDialogActions from '../common/forms/FormDialogActions';
import FormDialogAlerts from '../common/forms/FormDialogAlerts';
import FormDialogContent from '../common/forms/FormDialogContent';

const CustomerFormDialog = ({ open, onClose, editingCustomer = null, onSuccess }) => {
  const theme = useTheme();
  const dispatch = useDispatch();

  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    contact_no: '',
    NIC: '',
    address: '',
    date_of_birth: '',
  });

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitSuccess, setSubmitSuccess] = useState(false);

  useEffect(() => {
    if (editingCustomer) {
      setFormData({
        first_name: editingCustomer.first_name || '',
        last_name: editingCustomer.last_name || '',
        email: editingCustomer.email || '',
        contact_no: editingCustomer.contact_no || '',
        NIC: editingCustomer.NIC || '',
        address: editingCustomer.address || '',
        date_of_birth: editingCustomer.date_of_birth ? editingCustomer.date_of_birth.split('T')[0] : '',
      });
    } else {
      setFormData({
        first_name: '',
        last_name: '',
        email: '',
        contact_no: '',
        NIC: '',
        address: '',
        date_of_birth: '',
      });
    }
    setErrors({});
    setSubmitSuccess(false);
  }, [editingCustomer, open]);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.first_name.trim()) {
      newErrors.first_name = 'First name is required';
    }

    if (!formData.last_name.trim()) {
      newErrors.last_name = 'Last name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }

    if (!formData.contact_no.trim()) {
      newErrors.contact_no = 'Contact number is required';
    } else if (!/^\+?[\d\s\-\(\)]+$/.test(formData.contact_no)) {
      newErrors.contact_no = 'Contact number is invalid';
    }

    if (!formData.NIC.trim()) {
      newErrors.NIC = 'NIC is required';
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
      if (editingCustomer) {
        await dispatch(updateCustomer({ id: editingCustomer._id, data: formData })).unwrap();
        toast.success('Customer updated successfully');
        setSubmitSuccess(true);
      } else {
        await dispatch(createCustomer(formData)).unwrap();
        toast.success('Customer created successfully');
        setSubmitSuccess(true);
      }

      // Call onSuccess callback after a short delay to show success state
      setTimeout(() => {
        onClose();
        if (onSuccess) onSuccess();
      }, 1500);

    } catch (error) {
      const errorMessage = typeof error === 'string' ? error : 'Failed to save customer';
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
        {editingCustomer ? <Edit color="primary" /> : <Add color="primary" />}
        <Box>
          <Typography variant="h6" fontWeight={700}>
            {editingCustomer ? 'Edit Customer' : 'Add New Customer'}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {editingCustomer ? 'Update customer information' : 'Create a new customer in the system'}
          </Typography>
        </Box>
      </DialogTitle>

      <Divider />

      <FormDialogAlerts
        submitSuccess={submitSuccess}
        submitError={errors.submit}
        successMessage={`Customer ${editingCustomer ? 'updated' : 'created'} successfully!`}
      />

      <form onSubmit={handleSubmit}>
        <FormDialogContent>
            {/* Personal Information Section */}
            <FormSection
              title="Personal Information"
              icon={Info}
              color="primary"
              defaultExpanded={true}
            >
              <Grid container spacing={2}>
                  <FormField
                    label="First Name"
                    value={formData.first_name}
                    onChange={handleInputChange('first_name')}
                    error={errors.first_name}
                    required
                    disabled={loading || submitSuccess}
                    startAdornment={<Person sx={{ color: 'text.secondary', mr: 1 }} />}
                  />
                  <FormField
                    label="Last Name"
                    value={formData.last_name}
                    onChange={handleInputChange('last_name')}
                    error={errors.last_name}
                    required
                    disabled={loading || submitSuccess}
                  />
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
                  <FormField
                    label="Contact Number"
                    value={formData.contact_no}
                    onChange={handleInputChange('contact_no')}
                    error={errors.contact_no}
                    required
                    disabled={loading || submitSuccess}
                    startAdornment={<Phone sx={{ color: 'text.secondary', mr: 1 }} />}
                  />
              </Grid>
            </FormSection>

            {/* Identification Section */}
            <FormSection
              title="Identification"
              icon={CreditCard}
              color="success"
              defaultExpanded={true}
            >
              <Grid container spacing={2}>
                  <FormField
                    label="NIC"
                    value={formData.NIC}
                    onChange={handleInputChange('NIC')}
                    error={errors.NIC}
                    required
                    disabled={loading || submitSuccess}
                    startAdornment={<CreditCard sx={{ color: 'text.secondary', mr: 1 }} />}
                  />
                  <FormField
                    label="Date of Birth"
                    type="date"
                    value={formData.date_of_birth}
                    onChange={handleInputChange('date_of_birth')}
                    disabled={loading || submitSuccess}
                  />
              </Grid>
            </FormSection>

            {/* Address Section */}
            <FormSection
              title="Address Information"
              icon={Home}
              color="warning"
              defaultExpanded={true}
            >
              <Grid container spacing={2}>
                  <FormField
                    label="Address"
                    value={formData.address}
                    onChange={handleInputChange('address')}
                    disabled={loading || submitSuccess}
                    multiline
                    rows={4}
                    placeholder="Enter customer's address..."
                  />
              </Grid>
            </FormSection>
        </FormDialogContent>

        <FormDialogActions
          onCancel={handleClose}
          loading={loading}
          submitSuccess={submitSuccess}
          submitIcon={editingCustomer ? <Edit /> : <PersonAdd />}
          submitText={editingCustomer ? 'Update Customer' : 'Create Customer'}
          disabled={submitSuccess}
        />
      </form>
    </Dialog>
  );
};

export default CustomerFormDialog;