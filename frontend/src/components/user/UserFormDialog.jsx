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
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import { Person, Email, Phone, AdminPanelSettings, Edit, Add, Error, CheckCircle, PersonAdd, Info, ContactMail, Security } from '@mui/icons-material';
import { userService } from '../../services/userService';
import toast from 'react-hot-toast';
import FormSection from '../common/forms/FormSection';
import FormField from '../common/forms/FormField';
import FormDialogActions from '../common/forms/FormDialogActions';
import FormDialogAlerts from '../common/forms/FormDialogAlerts';
import FormDialogContent from '../common/forms/FormDialogContent';

const UserFormDialog = ({ open, onClose, editingUser = null, onSuccess }) => {
  const theme = useTheme();

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    first_name: '',
    last_name: '',
    phone: '',
    role: 'CUSTOMER',
    password: '',
  });

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitSuccess, setSubmitSuccess] = useState(false);

  useEffect(() => {
    if (editingUser) {
      setFormData({
        username: editingUser.username || '',
        email: editingUser.email || '',
        first_name: editingUser.first_name || '',
        last_name: editingUser.last_name || '',
        phone: editingUser.phone || '',
        role: editingUser.role || 'CUSTOMER',
        password: '', // Don't populate password for security
      });
    } else {
      setFormData({
        username: '',
        email: '',
        first_name: '',
        last_name: '',
        phone: '',
        role: 'CUSTOMER',
        password: '',
      });
    }
    setErrors({});
    setSubmitSuccess(false);
  }, [editingUser, open]);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.username.trim()) {
      newErrors.username = 'Username is required';
    }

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

    if (!editingUser && !formData.password.trim()) {
      newErrors.password = 'Password is required for new users';
    } else if (!editingUser && formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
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
      if (editingUser) {
        const updateData = { ...formData };
        if (!updateData.password) delete updateData.password; // Don't update password if empty
        await userService.updateUser(editingUser._id, updateData);
        toast.success('User updated successfully');
        setSubmitSuccess(true);
      } else {
        await userService.createUser(formData);
        toast.success('User created successfully');
        setSubmitSuccess(true);
      }

      // Call onSuccess callback after a short delay to show success state
      setTimeout(() => {
        onClose();
        if (onSuccess) onSuccess();
      }, 1500);

    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to save user';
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

  const getRoleIcon = (role) => {
    switch (role) {
      case 'ADMIN':
        return <AdminPanelSettings sx={{ fontSize: 16 }} />;
      case 'MANAGER':
        return <AdminPanelSettings sx={{ fontSize: 16 }} />;
      case 'CLERK':
        return <Person sx={{ fontSize: 16 }} />;
      default:
        return <Person sx={{ fontSize: 16 }} />;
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
        {editingUser ? <Edit color="primary" /> : <Add color="primary" />}
        <Box>
          <Typography variant="h6" fontWeight={700}>
            {editingUser ? 'Edit User' : 'Add New User'}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {editingUser ? 'Update user information and permissions' : 'Create a new user account in the system'}
          </Typography>
        </Box>
      </DialogTitle>

      <Divider />

      <FormDialogAlerts
        submitSuccess={submitSuccess}
        submitError={errors.submit}
        successMessage={`User ${editingUser ? 'updated' : 'created'} successfully!`}
      />

      <form onSubmit={handleSubmit}>
        <FormDialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            {/* Account Information Section */}
            <FormSection
              title="Account Information"
              icon={Info}
              color="primary"
              defaultExpanded={true}
            >
              <Grid container spacing={2}>
                <FormField
                  label="Username"
                  value={formData.username}
                  onChange={handleInputChange('username')}
                  error={errors.username}
                  required
                  disabled={loading || submitSuccess}
                  startAdornment={<Person sx={{ color: 'text.secondary', mr: 1 }} />}
                />
                <FormControl
                  fullWidth
                  error={!!errors.role}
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
                  <InputLabel>Role</InputLabel>
                  <Select
                    value={formData.role}
                    onChange={handleInputChange('role')}
                    label="Role"
                    startAdornment={
                      <Box sx={{ mr: 1, display: 'flex', alignItems: 'center' }}>
                        {getRoleIcon(formData.role)}
                      </Box>
                    }
                  >
                    <MenuItem value="CUSTOMER">
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Person sx={{ fontSize: 16 }} />
                        Customer
                      </Box>
                    </MenuItem>
                    <MenuItem value="CLERK">
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Person sx={{ fontSize: 16 }} />
                        Clerk
                      </Box>
                    </MenuItem>
                    <MenuItem value="MANAGER">
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <AdminPanelSettings sx={{ fontSize: 16 }} />
                        Manager
                      </Box>
                    </MenuItem>
                    <MenuItem value="ADMIN">
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <AdminPanelSettings sx={{ fontSize: 16 }} />
                        Admin
                      </Box>
                    </MenuItem>
                  </Select>
                </FormControl>
                {errors.role && (
                  <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 1 }}>
                    {errors.role}
                  </Typography>
                )}
              </Grid>
            </FormSection>

            {/* Personal Information Section */}
            <FormSection
              title="Personal Information"
              icon={Person}
              color="info"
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
              color="success"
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
                  label="Phone Number"
                  value={formData.phone}
                  onChange={handleInputChange('phone')}
                  disabled={loading || submitSuccess}
                  startAdornment={<Phone sx={{ color: 'text.secondary', mr: 1 }} />}
                />
              </Grid>
            </FormSection>

            {/* Security Information Section */}
            <FormSection
              title="Security Information"
              icon={Security}
              color="warning"
              defaultExpanded={true}
            >
              <Grid container spacing={2}>
                <FormField
                  label={editingUser ? "New Password (optional)" : "Password"}
                  type="password"
                  value={formData.password}
                  onChange={handleInputChange('password')}
                  error={errors.password}
                  helperText={editingUser ? "Leave blank to keep current password" : ""}
                  required={!editingUser}
                  disabled={loading || submitSuccess}
                />
              </Grid>
            </FormSection>
          </Box>
        </FormDialogContent>

        <FormDialogActions
          onCancel={handleClose}
          loading={loading}
          submitSuccess={submitSuccess}
          submitIcon={editingUser ? <Edit /> : <PersonAdd />}
          submitText={editingUser ? 'Update User' : 'Create User'}
          disabled={submitSuccess}
        />
      </form>
    </Dialog>
  );
};

export default UserFormDialog;