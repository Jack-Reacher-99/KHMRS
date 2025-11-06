import api from './api';
import { API_ENDPOINTS, USER_ROLES } from '../constants';

export const authService = {
  // Login - validates username/email and role
  login: async (credentials) => {
    const response = await api.post(API_ENDPOINTS.AUTH.LOGIN, credentials);
    
    // Backend wraps response in data property
    const { user, token } = response.data.data || response.data;
    
    // Validate user has required fields (check snake_case fields from backend)
    if (!user || !user.email || !user.role || !user.first_name || !user.last_name) {
      throw new Error('Invalid user data received from server');
    }

    // Transform snake_case to camelCase for frontend consistency
    const transformedUser = {
      ...user,
      firstName: user.first_name,
      lastName: user.last_name,
    };

    // Validate role is valid (backend uses uppercase)
    const validRoles = ['CUSTOMER', 'CLERK', 'MANAGER', 'ADMIN'];
    if (!validRoles.includes(transformedUser.role)) {
      throw new Error('Invalid user role');
    }

    return { user: transformedUser, token };
  },

  // Register - only creates customer accounts
  register: async (userData) => {
    // Force role to be CUSTOMER (uppercase to match backend enum)
    const customerData = {
      ...userData,
      role: 'CUSTOMER',
    };
    
    const response = await api.post(API_ENDPOINTS.AUTH.REGISTER, customerData);
    
    // Backend wraps response in data property
    const data = response.data.data || response.data;
    
    // Transform response if user data is present
    if (data.user && data.user.first_name) {
      data.user = {
        ...data.user,
        firstName: data.user.first_name,
        lastName: data.user.last_name,
      };
    }
    
    return data;
  },

  // Create user - admin only (for creating staff accounts)
  createUser: async (userData) => {
    const response = await api.post(API_ENDPOINTS.AUTH.REGISTER, userData);
    const data = response.data.data || response.data;
    
    // Transform snake_case to camelCase
    if (data.user && data.user.first_name) {
      data.user = {
        ...data.user,
        firstName: data.user.first_name,
        lastName: data.user.last_name,
      };
    }
    
    return data;
  },

  logout: async () => {
    // Optional: call logout endpoint if backend supports it
    // await api.post(API_ENDPOINTS.AUTH.LOGOUT);
  },

  getProfile: async () => {
    const response = await api.get(API_ENDPOINTS.AUTH.ME);
    return response.data;
  },

  updateProfile: async (userData) => {
    const response = await api.put(API_ENDPOINTS.AUTH.ME, userData);
    return response.data;
  },
  
  // Verify session
  verifySession: async () => {
    try {
      const response = await api.get(API_ENDPOINTS.AUTH.ME);
      return { valid: true, user: response.data };
    } catch (error) {
      return { valid: false, user: null };
    }
  },
};
