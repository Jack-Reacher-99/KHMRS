import { useState, useEffect } from 'react';
import { Container, Typography, Link } from '@mui/material';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuthStore } from '../../store/authStore';
import { authService } from '../../services/authService';
import { ROUTES } from '../../constants';
import { getRoleBasedRoute } from '../../hooks/useRoleRedirect';
import AnimatedBackground from '../../components/auth/AnimatedBackground';
import AuthCard from '../../components/auth/AuthCard';
import AuthForm from '../../components/auth/AuthForm';

const Login = () => {
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState({});
  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });

  useEffect(() => {
    // Load auto-saved form data
    const savedData = localStorage.getItem('loginFormData');
    if (savedData) {
      try {
        const parsedData = JSON.parse(savedData);
        setFormData(parsedData);
      } catch {
        console.warn('Failed to parse saved login form data');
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

    if (!formData.password) {
      errors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      errors.password = 'Password must be at least 6 characters';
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
      const { user, token } = await authService.login(formData);
      setAuth(user, token);
      toast.success(`Welcome back, ${user.first_name}!`);
      // localStorage.removeItem('loginFormData');
      // const targetRoute = getRoleBasedRoute(user.role);
      // navigate(targetRoute, { replace: true });
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || 'Login failed. Please try again.';
      setError(errorMessage);

      // Enhanced error handling
      if (error.response?.status === 429) {
        setError('Too many login attempts. Please wait a few minutes before trying again.');
      } else if (error.response?.status === 401) {
        setError('Invalid credentials. Please check your username and password.');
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
          title="Welcome Back"
          subtitle="Sign in to your KHRMS account"
          footer={
            <Typography variant="body2" color="text.secondary">
              {"Don't have an account? "}
              <Link
                component={RouterLink}
                to={ROUTES.REGISTER}
                sx={{
                  color: 'primary.main',
                  fontWeight: 600,
                  textDecoration: 'none',
                  '&:hover': {
                    textDecoration: 'underline',
                  },
                }}
              >
                Sign up now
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
            fields={[
              {
                name: 'username',
                label: 'Username',
                icon: 'Person',
              },
              {
                name: 'password',
                label: 'Password',
                type: 'password',
                icon: 'Lock',
              },
            ]}
            submitButtonText="Sign In"
            showForgotPassword={true}
            forgotPasswordLink="/forgot-password" 
          />
        </AuthCard>
      </Container>
    </AnimatedBackground>
  );
};

export default Login;