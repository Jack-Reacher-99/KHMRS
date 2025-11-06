import React, { useState } from 'react';
import {
  Stack,
  TextField,
  Button,
  Typography,
  Link,
  IconButton,
  InputAdornment,
  CircularProgress,
  Alert,
  Divider,
  Box,
  alpha,
  useTheme,
  Slide,
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  Person,
  Email,
  Lock,
  ArrowForward,
  Google,
  Facebook,
} from '@mui/icons-material';
import { Link as RouterLink } from 'react-router-dom';

const AuthForm = ({
  formData,
  setFormData,
  validationErrors,
  setValidationErrors,
  error,
  setError,
  loading,
  onSubmit,
  fields,
  submitButtonText,
  footerLink,
  footerText,
  showSocialButtons = true,
  showForgotPassword = false,
  forgotPasswordLink,
  fieldRows = null,
  isRow = false,
}) => {
  const theme = useTheme();
  const [showPassword, setShowPassword] = useState(false);
  const [mounted, setMounted] = useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });

    // Clear specific field error when user starts typing
    if (validationErrors[name]) {
      setValidationErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }

    // Clear general error
    if (error) setError('');

    // Auto-save form data to localStorage (debounced)
    setTimeout(() => {
      localStorage.setItem(`${onSubmit.name}FormData`, JSON.stringify({ ...formData, [name]: value }));
    }, 500);
  };

  const renderField = (field, index, isInRow = false) => {
    const commonProps = {
      fullWidth: true,
      name: field.name,
      label: field.label,
      value: formData[field.name] || '',
      onChange: handleChange,
      error: !!validationErrors[field.name],
      helperText: validationErrors[field.name],
      disabled: loading,
      sx: {
        '& .MuiOutlinedInput-root': {
          borderRadius: 2,
          background: alpha(theme.palette.background.paper, 0.5),
          transition: 'all 0.2s ease-in-out',
          '&:hover': {
            background: alpha(theme.palette.background.paper, 0.8),
          },
          '&.Mui-focused': {
            background: alpha(theme.palette.background.paper, 0.9),
            boxShadow: `0 0 0 2px ${alpha(theme.palette.primary.main, 0.2)}`,
          },
        },
        '& .MuiInputLabel-root.Mui-focused': {
          color: theme.palette.primary.main,
        },
      },
    };

    const getIcon = (iconName) => {
      const icons = {
        Person,
        Email,
        Lock,
      };
      const IconComponent = icons[iconName];
      return IconComponent ? <IconComponent sx={{ color: 'text.secondary', fontSize: 20 }} /> : null;
    };

    const getInputProps = (field) => {
      const props = {};

      if (field.icon) {
        props.startAdornment = (
          <InputAdornment position="start">
            {getIcon(field.icon)}
          </InputAdornment>
        );
      }

      if (field.type === 'password') {
        props.endAdornment = (
          <InputAdornment position="end">
            <IconButton
              onClick={() => setShowPassword(!showPassword)}
              edge="end"
              disabled={loading}
              sx={{
                color: 'text.secondary',
                '&:hover': {
                  color: 'primary.main',
                  background: alpha(theme.palette.primary.main, 0.1),
                },
              }}
            >
              {showPassword ? <VisibilityOff /> : <Visibility />}
            </IconButton>
          </InputAdornment>
        );
      }

      return props;
    };

    const fieldComponent = (
      <TextField
        {...commonProps} 
        type={field.type === 'password' && !showPassword ? 'password' : field.type || 'text'}
        InputProps={getInputProps(field)}
      />
    );

    return (
      <Slide key={field.name} in={mounted} direction="up" timeout={600 + index * 100}>
        {isInRow ? fieldComponent : fieldComponent}
      </Slide>
    );
  };

  const renderFieldRow = (rowFields, rowIndex) => {
    if (rowFields.length === 1) {
      return renderField(rowFields[0], rowIndex);
    }

    return (
      <Slide key={`row-${rowIndex}`} in={mounted} direction="down" timeout={600 + rowIndex * 250}>
        <Stack direction={isRow ? "row" : 'column'} spacing={2}>
          {rowFields.map((field, fieldIndex) => (
            <Box key={field.name} sx={{ flex: 1 ,width: '100vw'}}>
              {renderField(field, rowIndex + fieldIndex, true)}
            </Box>
          ))}
        </Stack>
      </Slide>
    );
  };

  return (
    <>
      {/* Error Alert */}
      {error && (
        <Slide in={!!error} direction="down" timeout={300}>
          <Alert
            severity="error"
            sx={{
              mb: 3,
              borderRadius: 2,
              border: `1px solid ${alpha(theme.palette.error.main, 0.2)}`,
              background: alpha(theme.palette.error.main, 0.05),
            }}
          >
            {error}
          </Alert>
        </Slide>
      )}

      <form onSubmit={onSubmit}>
        <Stack spacing={3}>
          {fieldRows ? (
            fieldRows.map((rowFields, rowIndex) => renderFieldRow(rowFields, rowIndex))
          ) : (
            fields.map((field, index) => renderField(field, index))
          )}

          {/* Forgot Password Link */}
          {showForgotPassword && (
            <Box sx={{ textAlign: 'right' }}>
              <Link
                component={RouterLink}
                to={forgotPasswordLink}
                sx={{
                  color: 'primary.main',
                  textDecoration: 'none',
                  fontSize: '0.875rem',
                  fontWeight: 500,
                  '&:hover': {
                    textDecoration: 'underline',
                  },
                }}
              >
                Forgot password?
              </Link>
            </Box>
          )}

          {/* Submit Button */}
          <Slide in={mounted} direction="down" timeout={1000}>
            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              disabled={loading}
              endIcon={loading ? null : <ArrowForward />}
              sx={{
                py: 1.5,
                borderRadius: 2,
                background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
                boxShadow: `0 4px 16px ${alpha(theme.palette.primary.main, 0.3)}`,
                fontSize: '1rem',
                fontWeight: 600,
                textTransform: 'none',
                transition: 'all 0.2s ease-in-out',
                '&:hover': {
                  transform: 'translateY(-1px)',
                  boxShadow: `0 6px 20px ${alpha(theme.palette.primary.main, 0.4)}`,
                },
                '&:active': {
                  transform: 'translateY(0)',
                },
                '&:disabled': {
                  background: alpha(theme.palette.action.disabled, 0.12),
                  color: theme.palette.action.disabled,
                  transform: 'none',
                  boxShadow: 'none',
                },
              }}
            >
              {loading ? (
                <CircularProgress size={24} sx={{ color: 'inherit' }} />
              ) : (
                submitButtonText
              )}
            </Button>
          </Slide>

          {/* Divider */}
          {showSocialButtons && (
            <Box sx={{ position: 'relative', my: 3 }}>
              <Divider sx={{ borderColor: alpha(theme.palette.divider, 0.1) }} />
            </Box>
          )}

          {/* Social Login Buttons */}
          {showSocialButtons && (
            <Stack direction="row" spacing={2}>
              <Button
                fullWidth
                variant="outlined"
                startIcon={<Google />}
                disabled={loading}
                sx={{
                  py: 1.2,
                  borderRadius: 2,
                  borderColor: alpha(theme.palette.divider, 0.2),
                  color: 'text.primary',
                  background: alpha(theme.palette.background.paper, 0.5),
                  '&:hover': {
                    borderColor: '#4285f4',
                    background: alpha('#4285f4', 0.05),
                    color: '#4285f4',
                  },
                }}
              >
                Google
              </Button>
              <Button
                fullWidth
                variant="outlined"
                startIcon={<Facebook />}
                disabled={loading}
                sx={{
                  py: 1.2,
                  borderRadius: 2,
                  borderColor: alpha(theme.palette.divider, 0.2),
                  color: 'text.primary',
                  background: alpha(theme.palette.background.paper, 0.5),
                  '&:hover': {
                    borderColor: '#1877F2',
                    background: alpha('#1877F2', 0.05),
                    color: '#1877F2',
                  },
                }}
              >
                Facebook
              </Button>
            </Stack>
          )}
        </Stack>
      </form>

      {/* Footer Link */}
      {footerLink && (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 3, textAlign: 'center' }}>
          {footerText}{' '}
          <Link
            component={RouterLink}
            to={footerLink}
            sx={{
              color: 'primary.main',
              fontWeight: 600,
              textDecoration: 'none',
              '&:hover': {
                textDecoration: 'underline',
              },
            }}
          >
            {footerLink === '/login' ? 'Sign in now' : 'Sign up now'}
          </Link>
        </Typography>
      )}
    </>
  );
};

export default AuthForm;