import { useState, useEffect } from 'react';
import { Container, Typography, Link } from '@mui/material';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { authService } from '../../services/authService';
import { ROUTES } from '../../constants';
import AnimatedBackground from '../../components/auth/AnimatedBackground';
import AuthCard from '../../components/auth/AuthCard';
import AuthForm from '../../components/auth/AuthForm';

const Register = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState({});
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    first_name: '',
    last_name: '',
    password: '',
    confirmPassword: '',
  });

  useEffect(() => {
    // Load auto-saved form data
    const savedData = localStorage.getItem('registerFormData');
    if (savedData) {
      try {
        const parsedData = JSON.parse(savedData);
        setFormData(parsedData);
      } catch {
        console.warn('Failed to parse saved register form data');
      }
    }
  }, []);

  const validateForm = () => {
    const errors = {};

    if (!formData.username.trim()) {
      errors.username = 'Username is required';
    } else if (formData.username.length < 3) {
      errors.username = 'Username must be at least 3 characters';
    }

    if (!formData.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = 'Please enter a valid email address';
    }

    if (!formData.first_name.trim()) {
      errors.first_name = 'First name is required';
    } else if (formData.first_name.length < 2) {
      errors.first_name = 'First name must be at least 2 characters';
    }

    if (!formData.last_name.trim()) {
      errors.last_name = 'Last name is required';
    } else if (formData.last_name.length < 2) {
      errors.last_name = 'Last name must be at least 2 characters';
    }

    if (!formData.password) {
      errors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      errors.password = 'Password must be at least 6 characters';
    }

    if (!formData.confirmPassword) {
      errors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }

    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const errors = validateForm();
    setValidationErrors(errors);

    if (Object.keys(errors).length > 0) {
      return;
    }

    setLoading(true);
    setError('');

    try {
      const { confirmPassword: _, ...registerData } = formData;
      await authService.register(registerData);
      toast.success('Account created successfully! Please login.');
      localStorage.removeItem('registerFormData');
      navigate(ROUTES.LOGIN);
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || 'Registration failed. Please try again.';
      setError(errorMessage);

      // Enhanced error handling
      if (error.response?.status === 409) {
        setError('Username or email already exists. Please choose different credentials.');
      } else if (error.response?.status === 400) {
        setError('Please check your input and try again.');
      } else if (!navigator.onLine) {
        setError('No internet connection. Please check your network and try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatedBackground>
      <Container maxWidth="sm">
        <AuthCard
          title="Create Account"
          subtitle="Join our KHRMS community"
          footer={
            <Typography variant="body2" color="text.secondary">
              {"Already have an account? "}
              <Link
                component={RouterLink}
                to={ROUTES.LOGIN}
                sx={{
                  color: 'primary.main',
                  fontWeight: 600,
                  textDecoration: 'none',
                  '&:hover': {
                    textDecoration: 'underline',
                  },
                }}
              >
                Sign in now
              </Link>
            </Typography>
          }
        >
          <AuthForm
            formData={formData}
            setFormData={setFormData}
            validationErrors={validationErrors}
            setValidationErrors={setValidationErrors}
            error={error}
            setError={setError}
            loading={loading}
            onSubmit={handleSubmit}
            isRow={true}
            fieldRows={[
              [
                {
                  name: 'username',
                  label: 'Username',
                  icon: 'Person',
                },
                {
                  name: 'email',
                  label: 'Email Address',
                  type: 'email',
                  icon: 'Email',
                },
              ],
              [
                {
                  name: 'first_name',
                  label: 'First Name',
                },
                {
                  name: 'last_name',
                  label: 'Last Name',
                },
              ],
              [
                {
                  name: 'password',
                  label: 'Password',
                  type: 'password',
                  icon: 'Lock',
                },
                {
                  name: 'confirmPassword',
                  label: 'Confirm Password',
                  type: 'password',
                  icon: 'Lock',
                },
              ],
            ]}
            submitButtonText="Create Account"
            showSocialButtons={true}
          />
        </AuthCard>
      </Container>
    </AnimatedBackground>
  );
};

export default Register;