import { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Paper,
  Box,
  Button,
  TextField,
  Grid,
  Avatar,
  Alert,
  useTheme,
  alpha,
  Card,
  CardContent,
  Divider,
  IconButton,
  Tooltip,
  Fade,
  Grow,
  Slide,
  Zoom,
  Chip,
  LinearProgress,
  Collapse,
  Fab,
} from '@mui/material';
import {
  Person,
  Email,
  Phone,
  Edit,
  Save,
  Cancel,
  Security,
  AccountCircle,
  PhotoCamera,
  KeyboardArrowUp,
  ExpandMore,
  ExpandLess,
  CheckCircle,
  Error as ErrorIcon,
} from '@mui/icons-material';
import { useAuthStore } from '../../store/authStore';
import { userService } from '../../services/userService';
import toast from 'react-hot-toast';

const UserProfile = () => {
  const theme = useTheme();
  const { user, updateUser } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [expandedSections, setExpandedSections] = useState({
    personal: true,
    security: false,
    account: false,
  });
  const [validationErrors, setValidationErrors] = useState({});
  const [profileData, setProfileData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  useEffect(() => {
    setMounted(true);
    // Check for reduced motion preference
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      document.documentElement.style.setProperty('--animation-duration', '0s');
      document.documentElement.style.setProperty('--transition-duration', '0s');
    }

  }, []);

  useEffect(() => {
    if (user) {
      setProfileData({
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        email: user.email || '',
        phone: user.phone || '',
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
    }
  }, [user]);

  const handleInputChange = (field, value) => {
    setProfileData(prev => ({
      ...prev,
      [field]: value,
    }));

    // Real-time validation
    const errors = { ...validationErrors };

    if (field === 'first_name') {
      if (!value.trim()) {
        errors.first_name = 'First name is required';
      } else if (value.length < 2) {
        errors.first_name = 'First name must be at least 2 characters';
      } else {
        delete errors.first_name;
      }
    }

    if (field === 'last_name') {
      if (!value.trim()) {
        errors.last_name = 'Last name is required';
      } else if (value.length < 2) {
        errors.last_name = 'Last name must be at least 2 characters';
      } else {
        delete errors.last_name;
      }
    }

    if (field === 'email') {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!value.trim()) {
        errors.email = 'Email is required';
      } else if (!emailRegex.test(value)) {
        errors.email = 'Please enter a valid email address';
      } else {
        delete errors.email;
      }
    }

    if (field === 'phone') {
      const phoneRegex = /^[+]?[1-9][\d]{0,15}$/;
      if (value && !phoneRegex.test(value.replace(/[\s\-()]/g, ''))) {
        errors.phone = 'Please enter a valid phone number';
      } else {
        delete errors.phone;
      }
    }

    if (field === 'newPassword') {
      if (value && value.length < 6) {
        errors.newPassword = 'Password must be at least 6 characters';
      } else {
        delete errors.newPassword;
      }
    }

    if (field === 'confirmPassword') {
      if (value && value !== profileData.newPassword) {
        errors.confirmPassword = 'Passwords do not match';
      } else {
        delete errors.confirmPassword;
      }
    }

    setValidationErrors(errors);
  };

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section],
    }));
  };


  const handleSaveProfile = async () => {
    // Validate all fields before submission
    const errors = {};
    if (!profileData.first_name.trim()) errors.first_name = 'First name is required';
    if (!profileData.last_name.trim()) errors.last_name = 'Last name is required';
    if (!profileData.email.trim()) errors.email = 'Email is required';

    if (profileData.newPassword) {
      if (!profileData.currentPassword) {
        errors.currentPassword = 'Current password is required to change password';
      }
      if (profileData.newPassword !== profileData.confirmPassword) {
        errors.confirmPassword = 'New passwords do not match';
      }
    }

    setValidationErrors(errors);

    if (Object.keys(errors).length > 0) {
      toast.error('Please fix the validation errors');
      return;
    }

    setLoading(true);
    try {
      const updateData = {
        first_name: profileData.first_name,
        last_name: profileData.last_name,
        email: profileData.email,
        phone: profileData.phone,
      };

      if (profileData.newPassword) {
        updateData.currentPassword = profileData.currentPassword;
        updateData.newPassword = profileData.newPassword;
      }

      const response = await userService.updateProfile(updateData);

      if (response.success) {
        updateUser(response.data);
        toast.success('Profile updated successfully');
        setIsEditing(false);
        setProfileData(prev => ({
          ...prev,
          currentPassword: '',
          newPassword: '',
          confirmPassword: '',
        }));
        setValidationErrors({});
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    // Reset to original values
    if (user) {
      setProfileData({
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        email: user.email || '',
        phone: user.phone || '',
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
    }
  };

  if (!user) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Alert severity="warning">
          You must be logged in to view your profile.
        </Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ py: 4, overflowX: 'hidden' }}>
      <Box sx={{ mb: 4, overflowX: 'hidden' }}>
        <Typography variant="h4" fontWeight={700} gutterBottom>
          User Profile
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Manage your personal information and account settings
        </Typography>
      </Box>

      <Fade in={mounted} timeout={800}>
        <Grid container spacing={4} sx={{overflowX: 'hidden'}}>
          {/* Profile Header */}
          <Grid item xs={12}>
            <Grid container spacing={4}>
              <Grid item xs={6}>
                <Grow in={mounted} timeout={1000}>
                  <Card
                    elevation={0}
                    sx={{
                      background: theme.palette.mode === 'dark'
                        ? 'linear-gradient(135deg, rgba(124, 77, 255, 0.15) 0%, rgba(233, 30, 99, 0.1) 100%)'
                        : 'linear-gradient(135deg, rgba(233, 30, 99, 0.1) 0%, rgba(74, 20, 140, 0.05) 100%)',
                      backdropFilter: 'blur(20px)',
                      border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                      borderRadius: 3,
                      overflowX: 'hidden',
                      position: 'relative',
                      width: '45vw',
                      overflow: 'hidden',
                      '&::before': {
                        content: '""',
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        height: 4,
                        background: 'linear-gradient(90deg, #667eea, #764ba2, #f093fb)',
                      },
                    }}
                  >
                    <CardContent sx={{ p: 4 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                        <Box sx={{ position: 'relative' }}>
                          <Avatar
                            sx={{
                              width: 80,
                              height: 80,
                              bgcolor: 'primary.main',
                              fontSize: '2rem',
                              fontWeight: 700,
                              transition: 'all 0.3s ease',
                              '&:hover': {
                                transform: 'scale(1.05)',
                                boxShadow: '0 8px 25px rgba(102, 126, 234, 0.4)',
                              },
                            }}
                          >
                            {user.first_name?.[0]}{user.last_name?.[0]}
                          </Avatar>
                          <Tooltip title="Change Profile Picture">
                            <IconButton
                              sx={{
                                position: 'absolute',
                                bottom: 0,
                                right: 0,
                                bgcolor: 'primary.main',
                                color: 'white',
                                width: 28,
                                height: 28,
                                '&:hover': {
                                  bgcolor: 'primary.dark',
                                  transform: 'scale(1.1)',
                                },
                                transition: 'all 0.3s ease',
                              }}
                            >
                              <PhotoCamera sx={{ fontSize: 16 }} />
                            </IconButton>
                          </Tooltip>
                        </Box>
                        <Box sx={{ flex: 1 }}>
                          <Typography variant="h5" fontWeight={600} gutterBottom>
                            {user.first_name} {user.last_name}
                          </Typography>
                          <Typography variant="body1" color="text.secondary" gutterBottom>
                            {user.email}
                          </Typography>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Chip
                              label={`Role: ${user.role?.charAt(0).toUpperCase() + user.role?.slice(1)}`}
                              size="small"
                              color="primary"
                              variant="outlined"
                              sx={{
                                fontWeight: 500,
                                '& .MuiChip-label': {
                                  px: 2,
                                },
                              }}
                            />
                            {isEditing && (
                              <Chip
                                label="Editing"
                                size="small"
                                color="warning"
                                sx={{
                                  animation: 'pulse 2s infinite',
                                  '@keyframes pulse': {
                                    '0%': { opacity: 1 },
                                    '50%': { opacity: 0.5 },
                                    '100%': { opacity: 1 },
                                  },
                                }}
                              />
                            )}
                          </Box>
                        </Box>
                        <Box>
                          {!isEditing ? (
                            <Tooltip title="Edit Profile">
                              <IconButton
                                onClick={() => setIsEditing(true)}
                                sx={{
                                  bgcolor: 'primary.main',
                                  color: 'white',
                                  width: 48,
                                  height: 48,
                                  transition: 'all 0.3s ease',
                                  '&:hover': {
                                    bgcolor: 'primary.dark',
                                    transform: 'scale(1.1) rotate(5deg)',
                                    boxShadow: '0 8px 25px rgba(102, 126, 234, 0.4)',
                                  },
                                }}
                              >
                                <Edit />
                              </IconButton>
                            </Tooltip>
                          ) : (
                            <Box sx={{ display: 'flex', gap: 1 }}>
                              <Tooltip title="Save Changes">
                                <IconButton
                                  onClick={handleSaveProfile}
                                  disabled={loading}
                                  sx={{
                                    bgcolor: 'success.main',
                                    color: 'white',
                                    width: 48,
                                    height: 48,
                                    transition: 'all 0.3s ease',
                                    '&:hover': {
                                      bgcolor: 'success.dark',
                                      transform: 'scale(1.1)',
                                      boxShadow: '0 8px 25px rgba(76, 175, 80, 0.4)',
                                    },
                                    '&:disabled': {
                                      bgcolor: 'grey.400',
                                      transform: 'none',
                                    },
                                  }}
                                >
                                  <Save />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Cancel">
                                <IconButton
                                  onClick={handleCancelEdit}
                                  sx={{
                                    bgcolor: 'error.main',
                                    color: 'white',
                                    width: 48,
                                    height: 48,
                                    transition: 'all 0.3s ease',
                                    '&:hover': {
                                      bgcolor: 'error.dark',
                                      transform: 'scale(1.1)',
                                      boxShadow: '0 8px 25px rgba(244, 67, 54, 0.4)',
                                    },
                                  }}
                                >
                                  <Cancel />
                                </IconButton>
                              </Tooltip>
                            </Box>
                          )}
                        </Box>
                      </Box>
                    </CardContent>
                  </Card>
                </Grow>
              </Grid>
              {/* Account Information */}
              <Grid item xs={6}>
                <Slide in={mounted} direction="up" timeout={1600}>
                  <Card
                    elevation={0}
                    sx={{
                      background: theme.palette.mode === 'dark'
                        ? 'linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)'
                        : 'linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.7) 100%)',
                      backdropFilter: 'blur(20px)',
                      border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                      borderRadius: 3,
                      width: '45vw',
                      overflow: 'hidden',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease',
                      '&:hover': {
                        transform: 'translateY(-2px)',
                        boxShadow: '0 8px 25px rgba(0,0,0,0.1)',
                      },
                    }}
                    onClick={() => toggleSection('account')}
                  >
                    <CardContent sx={{ p: 4 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
                        <Box>
                          <Typography variant="h6" fontWeight={600}>
                            Account Information
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            View your account details and activity
                          </Typography>
                        </Box>
                        <IconButton
                          sx={{
                            transform: expandedSections.account ? 'rotate(180deg)' : 'rotate(0deg)',
                            transition: 'transform 0.3s ease',
                          }}
                        >
                          {expandedSections.account ? <ExpandLess /> : <ExpandMore />}
                        </IconButton>
                      </Box>

                      <Collapse in={expandedSections.account}>
                        <Divider sx={{ mb: 3 }} />
                        <Grid container spacing={2}>
                          <Grid item xs={12} sm={6}>
                            <Box sx={{ p: 2, borderRadius: 2, bgcolor: alpha(theme.palette.primary.main, 0.05) }}>
                              <Typography variant="body2" color="text.secondary">
                                Username
                              </Typography>
                              <Typography variant="body1" fontWeight={500}>
                                {user.username || 'N/A'}
                              </Typography>
                            </Box>
                          </Grid>
                          <Grid item xs={12} sm={6}>
                            <Box sx={{ p: 2, borderRadius: 2, bgcolor: alpha(theme.palette.secondary.main, 0.05) }}>
                              <Typography variant="body2" color="text.secondary">
                                Role
                              </Typography>
                              <Typography variant="body1" fontWeight={500}>
                                {user.role?.charAt(0).toUpperCase() + user.role?.slice(1)}
                              </Typography>
                            </Box>
                          </Grid>
                          <Grid item xs={12} sm={6}>
                            <Box sx={{ p: 2, borderRadius: 2, bgcolor: alpha(theme.palette.success.main, 0.05) }}>
                              <Typography variant="body2" color="text.secondary">
                                Account Created
                              </Typography>
                              <Typography variant="body1" fontWeight={500}>
                                {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                              </Typography>
                            </Box>
                          </Grid>
                          <Grid item xs={12} sm={6}>
                            <Box sx={{ p: 2, borderRadius: 2, bgcolor: alpha(theme.palette.warning.main, 0.05) }}>
                              <Typography variant="body2" color="text.secondary">
                                Last Updated
                              </Typography>
                              <Typography variant="body1" fontWeight={500}>
                                {user.updatedAt ? new Date(user.updatedAt).toLocaleDateString() : 'N/A'}
                              </Typography>
                            </Box>
                          </Grid>
                        </Grid>
                      </Collapse>
                    </CardContent>
                  </Card>
                </Slide>
              </Grid>
            </Grid>
          </Grid>

          {/* Profile Information */}
          <Grid item xs={12}>
            <Slide in={mounted} direction="up" timeout={1200}>
              <Card
                elevation={0}
                sx={{
                  background: theme.palette.mode === 'dark'
                    ? 'linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)'
                    : 'linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.7) 100%)',
                  backdropFilter: 'blur(20px)',
                  border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                  borderRadius: 3,
                  width: '45vw',
                  overflow: 'hidden',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-2px)',
                    boxShadow: '0 8px 25px rgba(0,0,0,0.1)',
                  },
                }}
                onClick={() => toggleSection('personal')}
              >
                <CardContent sx={{ p: 4 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <AccountCircle sx={{ fontSize: 40, color: 'primary.main' }} />
                      <Box>
                        <Typography variant="h6" fontWeight={600}>
                          Personal Information
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Update your personal details
                        </Typography>
                      </Box>
                    </Box>
                    <IconButton
                      sx={{
                        transform: expandedSections.personal ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 0.3s ease',
                      }}
                    >
                      {expandedSections.personal ? <ExpandLess /> : <ExpandMore />}
                    </IconButton>
                  </Box>

                  <Collapse in={expandedSections.personal}>

                    <Grid container spacing={3}>
                      <Grid item xs={12} sm={6}>
                        <Zoom in={expandedSections.personal} timeout={800}>
                          <TextField
                            fullWidth
                            label="First Name"
                            value={profileData.first_name}
                            onChange={(e) => handleInputChange('first_name', e.target.value)}
                            disabled={!isEditing}
                            error={!!validationErrors.first_name}
                            helperText={validationErrors.first_name}
                            sx={{
                              '& .MuiOutlinedInput-root': {
                                transition: 'all 0.3s ease',
                                '&:hover fieldset': {
                                  borderColor: 'primary.main',
                                  transform: 'scale(1.01)',
                                },
                                '&.Mui-focused fieldset': {
                                  transform: 'scale(1.02)',
                                },
                              },
                            }}
                            InputProps={{
                              startAdornment: (
                                <Person sx={{ color: 'action.active', mr: 1, transition: 'color 0.3s ease' }} />
                              ),
                            }}
                          />
                        </Zoom>
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <Zoom in={expandedSections.personal} timeout={1000}>
                          <TextField
                            fullWidth
                            label="Last Name"
                            value={profileData.last_name}
                            onChange={(e) => handleInputChange('last_name', e.target.value)}
                            disabled={!isEditing}
                            error={!!validationErrors.last_name}
                            helperText={validationErrors.last_name}
                            sx={{
                              '& .MuiOutlinedInput-root': {
                                transition: 'all 0.3s ease',
                                '&:hover fieldset': {
                                  borderColor: 'primary.main',
                                  transform: 'scale(1.01)',
                                },
                                '&.Mui-focused fieldset': {
                                  transform: 'scale(1.02)',
                                },
                              },
                            }}
                            InputProps={{
                              startAdornment: (
                                <Person sx={{ color: 'action.active', mr: 1, transition: 'color 0.3s ease' }} />
                              ),
                            }}
                          />
                        </Zoom>
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <Zoom in={expandedSections.personal} timeout={1200}>
                          <TextField
                            fullWidth
                            label="Email"
                            type="email"
                            value={profileData.email}
                            onChange={(e) => handleInputChange('email', e.target.value)}
                            disabled={!isEditing}
                            error={!!validationErrors.email}
                            helperText={validationErrors.email}
                            sx={{
                              '& .MuiOutlinedInput-root': {
                                transition: 'all 0.3s ease',
                                '&:hover fieldset': {
                                  borderColor: 'primary.main',
                                  transform: 'scale(1.01)',
                                },
                                '&.Mui-focused fieldset': {
                                  transform: 'scale(1.02)',
                                },
                              },
                            }}
                            InputProps={{
                              startAdornment: (
                                <Email sx={{ color: 'action.active', mr: 1, transition: 'color 0.3s ease' }} />
                              ),
                            }}
                          />
                        </Zoom>
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <Zoom in={expandedSections.personal} timeout={1400}>
                          <TextField
                            fullWidth
                            label="Phone"
                            value={profileData.phone}
                            onChange={(e) => handleInputChange('phone', e.target.value)}
                            disabled={!isEditing}
                            error={!!validationErrors.phone}
                            helperText={validationErrors.phone}
                            sx={{
                              '& .MuiOutlinedInput-root': {
                                transition: 'all 0.3s ease',
                                '&:hover fieldset': {
                                  borderColor: 'primary.main',
                                  transform: 'scale(1.01)',
                                },
                                '&.Mui-focused fieldset': {
                                  transform: 'scale(1.02)',
                                },
                              },
                            }}
                            InputProps={{
                              startAdornment: (
                                <Phone sx={{ color: 'action.active', mr: 1, transition: 'color 0.3s ease' }} />
                              ),
                            }}
                          />
                        </Zoom>
                      </Grid>
                    </Grid>
                  </Collapse>
                </CardContent>
              </Card>
            </Slide>
          </Grid>

          {/* Security Settings */}
          {isEditing && (
            <Grid item xs={12}>
              <Slide in={isEditing} direction="up" timeout={800}>
                <Card
                  elevation={0}
                  sx={{
                    background: theme.palette.mode === 'dark'
                      ? 'linear-gradient(135deg, rgba(244, 67, 54, 0.15) 0%, rgba(211, 47, 47, 0.1) 100%)'
                      : 'linear-gradient(135deg, rgba(244, 67, 54, 0.1) 0%, rgba(211, 47, 47, 0.05) 100%)',
                    backdropFilter: 'blur(20px)',
                    border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                    borderRadius: 3,
                    width: '45vw',
                    overflowX: 'hidden',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      transform: 'translateY(-2px)',
                      boxShadow: '0 8px 25px rgba(244, 67, 54, 0.1)',
                    },
                  }}
                  onClick={() => toggleSection('security')}
                >
                  <CardContent sx={{ p: 4 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Security sx={{ fontSize: 40, color: 'error.main' }} />
                        <Box>
                          <Typography variant="h6" fontWeight={600}>
                            Change Password
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Leave blank if you don't want to change your password
                          </Typography>
                        </Box>
                      </Box>
                      <IconButton
                        sx={{
                          transform: expandedSections.security ? 'rotate(180deg)' : 'rotate(0deg)',
                          transition: 'transform 0.3s ease',
                        }}
                      >
                        {expandedSections.security ? <ExpandLess /> : <ExpandMore />}
                      </IconButton>
                    </Box>

                    <Collapse in={expandedSections.security}>

                      <Grid container spacing={3}>
                        <Grid item xs={12}>
                          <Zoom in={expandedSections.security} timeout={800}>
                            <TextField
                              fullWidth
                              label="Current Password"
                              type="password"
                              value={profileData.currentPassword}
                              onChange={(e) => handleInputChange('currentPassword', e.target.value)}
                              placeholder="Enter your current password"
                              error={!!validationErrors.currentPassword}
                              helperText={validationErrors.currentPassword}
                              sx={{
                                '& .MuiOutlinedInput-root': {
                                  transition: 'all 0.3s ease',
                                  '&:hover fieldset': {
                                    borderColor: 'error.main',
                                    transform: 'scale(1.01)',
                                  },
                                  '&.Mui-focused fieldset': {
                                    transform: 'scale(1.02)',
                                  },
                                },
                              }}
                            />
                          </Zoom>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                          <Zoom in={expandedSections.security} timeout={1000}>
                            <TextField
                              fullWidth
                              label="New Password"
                              type="password"
                              value={profileData.newPassword}
                              onChange={(e) => handleInputChange('newPassword', e.target.value)}
                              placeholder="Enter new password"
                              error={!!validationErrors.newPassword}
                              helperText={validationErrors.newPassword}
                              sx={{
                                '& .MuiOutlinedInput-root': {
                                  transition: 'all 0.3s ease',
                                  '&:hover fieldset': {
                                    borderColor: 'error.main',
                                    transform: 'scale(1.01)',
                                  },
                                  '&.Mui-focused fieldset': {
                                    transform: 'scale(1.02)',
                                  },
                                },
                              }}
                            />
                          </Zoom>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                          <Zoom in={expandedSections.security} timeout={1200}>
                            <TextField
                              fullWidth
                              label="Confirm New Password"
                              type="password"
                              value={profileData.confirmPassword}
                              onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                              placeholder="Confirm new password"
                              error={!!validationErrors.confirmPassword}
                              helperText={validationErrors.confirmPassword}
                              sx={{
                                '& .MuiOutlinedInput-root': {
                                  transition: 'all 0.3s ease',
                                  '&:hover fieldset': {
                                    borderColor: 'error.main',
                                    transform: 'scale(1.01)',
                                  },
                                  '&.Mui-focused fieldset': {
                                    transform: 'scale(1.02)',
                                  },
                                },
                              }}
                            />
                          </Zoom>
                        </Grid>
                      </Grid>
                    </Collapse>
                  </CardContent>
                </Card>
              </Slide>
            </Grid>
          )}


        </Grid>
      </Fade>
    </Container>
  );
};

export default UserProfile;