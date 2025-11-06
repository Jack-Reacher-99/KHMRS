import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { authService } from '../services/authService';
import { ROUTES } from '../constants';

// Hook to check session validity on app load
export const useSessionCheck = () => {
  const navigate = useNavigate();
  const { isAuthenticated, setAuth, logout, isSessionValid, extendSession } = useAuthStore();

  useEffect(() => {
    const checkSession = async () => {
      if (!isAuthenticated) return;

      // Check local session expiry
      if (!isSessionValid()) {
        console.log('Session expired locally');
        logout();
        navigate(ROUTES.LOGIN);
        return;
      }

      // Optional: Verify with backend (commented out to avoid immediate logout)
      // Uncomment when /api/auth/me endpoint is ready
      /*
      try {
        const { valid, user } = await authService.verifySession();
        if (valid && user) {
          extendSession();
        } else {
          logout();
          navigate(ROUTES.LOGIN);
        }
      } catch (error) {
        console.error('Session verification failed:', error);
        logout();
        navigate(ROUTES.LOGIN);
      }
      */
    };

    // Run check after a short delay to avoid immediate logout on page load
    const timeoutId = setTimeout(checkSession, 1000);
    
    // Check every 5 minutes
    const interval = setInterval(checkSession, 5 * 60 * 1000);
    
    return () => {
      clearTimeout(timeoutId);
      clearInterval(interval);
    };
  }, [isAuthenticated, logout, navigate, isSessionValid]);
};
