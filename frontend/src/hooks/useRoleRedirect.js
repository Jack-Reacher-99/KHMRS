import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { ROUTES, USER_ROLES } from '../constants';

export const getRoleBasedRoute = (role) => {
  const routeMap = {
    [USER_ROLES.CUSTOMER]: ROUTES.CUSTOMER_DASHBOARD,
    [USER_ROLES.CLERK]: ROUTES.CLERK_DASHBOARD,
    [USER_ROLES.ADMIN]: ROUTES.ADMIN_DASHBOARD,
    [USER_ROLES.MANAGER]: ROUTES.MANAGER_DASHBOARD,
    [USER_ROLES.TRAVEL_COMPANY]: '/travel-company/dashboard',
  };

  return routeMap[role] || ROUTES.LOGIN;
};

// Hook to redirect user based on role
export const useRoleRedirect = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (isAuthenticated && user) {
      const targetRoute = getRoleBasedRoute(user.role);
      navigate(targetRoute);
    }
  }, [isAuthenticated, user, navigate]);
};

// Hook to redirect if not authenticated
export const useAuthRedirect = (redirectTo = ROUTES.LOGIN) => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate(redirectTo);
    }
  }, [isAuthenticated, navigate, redirectTo]);
};
