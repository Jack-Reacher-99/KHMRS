export const USER_ROLES = {
  CUSTOMER: 'CUSTOMER',
  CLERK: 'CLERK',
  ADMIN: 'ADMIN',
  MANAGER: 'MANAGER',
  TRAVEL_COMPANY: 'TRAVEL_COMPANY',
};

export const RESERVATION_STATUS = {
  PENDING: 'PENDING',
  GUARANTEED: 'GUARANTEED',
  CONFIRMED: 'CONFIRMED',
  CHECKED_IN: 'CHECKED_IN',
  CHECKED_OUT: 'CHECKED_OUT',
  CANCELLED: 'CANCELLED',
  AUTO_CANCELLED: 'AUTO_CANCELLED',
  NO_SHOW: 'NO_SHOW',
};

export const ROOM_STATUS = {
  AVAILABLE: 'AVAILABLE',
  OCCUPIED: 'OCCUPIED',
  MAINTENANCE: 'MAINTENANCE',
  RESERVED: 'RESERVED',
  CLEANING: 'CLEANING',
  OUT_OF_SERVICE: 'OUT_OF_SERVICE',
};

export const ROOM_TYPES = {
  STANDARD: 'STANDARD',
  DELUXE: 'DELUXE',
  SUITE: 'SUITE',
  RESIDENTIAL_SUITE: 'RESIDENTIAL_SUITE',
  EXECUTIVE: 'EXECUTIVE',
  PRESIDENTIAL: 'PRESIDENTIAL',
};

export const PAYMENT_METHODS = {
  CASH: 'CASH',
  CREDIT_CARD: 'CREDIT_CARD',
  DEBIT_CARD: 'DEBIT_CARD',
  STRIPE: 'STRIPE',
};

export const SERVICE_TYPES = {
  RESTAURANT: 'RESTAURANT',
  ROOM_SERVICE: 'ROOM_SERVICE',
  LAUNDRY: 'LAUNDRY',
  TELEPHONE: 'TELEPHONE',
  CLUB_FACILITY: 'CLUB_FACILITY',
  MINIBAR: 'MINIBAR',
  SPA: 'SPA',
  OTHER: 'OTHER',
};

export const ROUTES = {
  // Public
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  
  // Customer
  CUSTOMER_DASHBOARD: '/customer/dashboard',
  CUSTOMER_RESERVATIONS: '/customer/reservations',
  CUSTOMER_PROFILE: '/customer/profile',
  
  // Clerk
  CLERK_DASHBOARD: '/clerk/dashboard',
  CLERK_CHECKIN: '/clerk/checkin',
  CLERK_CHECKOUT: '/clerk/checkout',
  CLERK_RESERVATIONS: '/clerk/reservations',
  
  // Admin
  ADMIN_DASHBOARD: '/admin/dashboard',
  ADMIN_PROPERTIES: '/admin/properties',
  ADMIN_ROOMS: '/admin/rooms',
  ADMIN_CUSTOMERS: '/admin/customers',
  ADMIN_USERS: '/admin/users',
  ADMIN_SERVICES: '/admin/services',
  
  // Manager
  MANAGER_DASHBOARD: '/manager/dashboard',
  MANAGER_REPORTS: '/manager/reports',
  MANAGER_ANALYTICS: '/manager/analytics',
  
  // Error
  NOT_FOUND: '/404',
  UNAUTHORIZED: '/unauthorized',
};

export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    LOGOUT: '/auth/logout',
    ME: '/auth/me',
  },
  CUSTOMERS: '/customers',
  PROPERTIES: '/properties',
  ROOMS: '/rooms',
  RESERVATIONS: '/reservations',
  SERVICES: '/services',
  PAYMENTS: '/payments',
  REPORTS: '/reports',
};

export const STORAGE_KEYS = {
  AUTH_TOKEN: 'auth_token',
  USER_DATA: 'user_data',
  THEME_MODE: 'theme_mode',
};
