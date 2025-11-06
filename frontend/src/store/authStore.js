import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { STORAGE_KEYS, USER_ROLES } from '../constants';

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      sessionExpiry: null,

      // Set authentication data after login
      setAuth: (user, token) => {
        const expiry = Date.now() + (24 * 60 * 60 * 1000); // 24 hours
        set({
          user,
          token,
          isAuthenticated: true,
          sessionExpiry: expiry
        });

        // Reconnect socket with new token
        if (window.socketService) {
          window.socketService.connect();
        }
      },

      // Clear authentication data
      logout: () => set({ 
        user: null, 
        token: null, 
        isAuthenticated: false,
        sessionExpiry: null
      }),

      // Update user profile data
      updateUser: (userData) => set(state => ({
        user: { ...state.user, ...userData }
      })),

      // Check if user has specific role
      hasRole: (role) => {
        const { user } = get();
        return user?.role === role;
      },

      // Check if user has any of the specified roles
      hasAnyRole: (roles) => {
        const { user } = get();
        return roles.includes(user?.role);
      },

      // Check if user is admin
      isAdmin: () => {
        const { user } = get();
        return user?.role === USER_ROLES.ADMIN;
      },

      // Check if session is valid
      isSessionValid: () => {
        const { sessionExpiry, isAuthenticated } = get();
        if (!isAuthenticated || !sessionExpiry) return false;
        return Date.now() < sessionExpiry;
      },

      // Extend session
      extendSession: () => {
        const expiry = Date.now() + (24 * 60 * 60 * 1000);
        set({ sessionExpiry: expiry });
      },

      // Get user email
      getUserEmail: () => {
        const { user } = get();
        return user?.email || null;
      },

      // Get user full name
      getUserFullName: () => {
        const { user } = get();
        return user ? `${user.firstName} ${user.lastName}` : null;
      },
    }),
    {
      name: STORAGE_KEYS.USER_DATA,
      partialize: (state) => ({ 
        user: state.user, 
        token: state.token,
        isAuthenticated: state.isAuthenticated,
        sessionExpiry: state.sessionExpiry
      }),
    }
  )
);
