import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { ProtectedRoute } from './ProtectedRoute';
import { ROUTES, USER_ROLES } from '../constants';
import { getRoleBasedRoute } from '../hooks/useRoleRedirect';

// Lazy load pages
import { lazy, Suspense } from 'react';
import CircularProgress from '@mui/material/CircularProgress';
import Box from '@mui/material/Box';

// Layout
import DashboardLayout from '../components/layout/DashboardLayout';

const Loading = () => (
  <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
    <CircularProgress />
  </Box>
);

// Auth Pages
const Login = lazy(() => import('../pages/auth/Login'));
const Register = lazy(() => import('../pages/auth/Register'));

// Customer Pages
const CustomerDashboard = lazy(() => import('../pages/customer/Dashboard'));
const CustomerReservations = lazy(() => import('../pages/customer/MyReservations'));
const CustomerProfile = lazy(() => import('../pages/common/UserProfile'));
const BookRoom = lazy(() => import('../pages/customer/BookRoom'));

// Travel Company Pages
const TravelCompanyDashboard = lazy(() => import('../pages/travelCompany/Dashboard'));

// Common Pages
const UserProfilePage = lazy(() => import('../pages/common/UserProfile'));

// Clerk Pages
const ClerkDashboard = lazy(() => import('../pages/clerk/Dashboard'));
const CheckIn = lazy(() => import('../pages/clerk/CheckIn'));
const CheckOut = lazy(() => import('../pages/clerk/CheckOut'));

// Admin Pages
const AdminDashboard = lazy(() => import('../pages/admin/Dashboard'));
const PropertiesManagement = lazy(() => import('../pages/admin/Properties'));
const RoomsManagement = lazy(() => import('../pages/admin/Rooms'));
const CustomersManagement = lazy(() => import('../pages/admin/Customers'));
const ReservationsManagement = lazy(() => import('../pages/admin/Reservations'));
const TravelCompaniesManagement = lazy(() => import('../pages/admin/TravelCompanies'));
const UsersManagement = lazy(() => import('../pages/admin/Users'));
const ReportsManagement = lazy(() => import('../pages/admin/Reports'));


// Manager Pages
const ManagerDashboard = lazy(() => import('../pages/manager/Dashboard'));
const ManagerReservations = lazy(() => import('../pages/manager/Reservations'));
const ManagerRevenue = lazy(() => import('../pages/manager/Revenue'));
const ManagerStaff = lazy(() => import('../pages/manager/Staff'));
const Reports = lazy(() => import('../pages/manager/Reports'));

// Error Pages
const NotFound = lazy(() => import('../pages/error/NotFound'));
const Unauthorized = lazy(() => import('../pages/error/Unauthorized'));

export const AppRouter = () => {
  const { isAuthenticated, user } = useAuthStore();

  return (
    <div style={{ width: '100vw',overflowX: 'hidden'}}>
      <BrowserRouter>
        <Suspense fallback={<Loading />}>
          <Routes>

            {/* Public Routes */}
            <Route path={ROUTES.LOGIN} element={
              isAuthenticated ? <Navigate to={getRoleBasedRoute(user?.role)} /> : <Login />
            } />
            <Route path={ROUTES.REGISTER} element={<Register />} />

            {/* Customer Routes */}
            <Route path="/customer" element={
              <ProtectedRoute allowedRoles={[USER_ROLES.CUSTOMER]}>
                <DashboardLayout />
              </ProtectedRoute>
            }>
              <Route path="dashboard" element={<CustomerDashboard />} />
              <Route path="reservations" element={<CustomerReservations />} />
              <Route path="profile" element={<CustomerProfile />} />
              <Route path="book" element={<BookRoom />} />
            </Route>

            {/* Travel Company Routes */}
            <Route path="/travel-company" element={
              <ProtectedRoute allowedRoles={[USER_ROLES.TRAVEL_COMPANY]}>
                <DashboardLayout />
              </ProtectedRoute>
            }>
              <Route path="dashboard" element={<TravelCompanyDashboard />} />
            </Route>

            {/* Common Routes - Available to all authenticated users */}
            <Route path="/profile" element={
              <ProtectedRoute allowedRoles={[USER_ROLES.ADMIN, USER_ROLES.MANAGER, USER_ROLES.CLERK, USER_ROLES.CUSTOMER, USER_ROLES.TRAVEL_COMPANY]}>
                <UserProfilePage />
              </ProtectedRoute>
            } />

            {/* Clerk Routes */}
            <Route path="/clerk" element={
              <ProtectedRoute allowedRoles={[USER_ROLES.CLERK, USER_ROLES.ADMIN]}>
                <DashboardLayout />
              </ProtectedRoute>
            }>
              <Route path="dashboard" element={<ClerkDashboard />} />
              <Route path="checkin" element={<CheckIn />} />
              <Route path="checkout" element={<CheckOut />} />
              <Route path="reservations" element={<ReservationsManagement />} />
            </Route>

            {/* Admin Routes */}
            <Route path="/admin" element={
              <ProtectedRoute allowedRoles={[USER_ROLES.ADMIN]}>
                <DashboardLayout />
              </ProtectedRoute>
            }>
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="properties" element={<PropertiesManagement />} />
              <Route path="rooms" element={<RoomsManagement />} />
              <Route path="customers" element={<CustomersManagement />} />
              <Route path="reservations" element={<ReservationsManagement />} />
              <Route path="travel-companies" element={<TravelCompaniesManagement />} />
              <Route path="users" element={<UsersManagement />} />
              <Route path="reports" element={<ReportsManagement />} />
            </Route>


            {/* Manager Routes */}
            <Route path="/manager" element={
              <ProtectedRoute allowedRoles={[USER_ROLES.MANAGER, USER_ROLES.ADMIN]}>
                <DashboardLayout />
              </ProtectedRoute>
            }>
              <Route path="dashboard" element={<ManagerDashboard />} />
              <Route path="reservations" element={<ManagerReservations />} />
              <Route path="revenue" element={<ManagerRevenue />} />
              <Route path="staff" element={<ManagerStaff />} />
              <Route path="reports" element={<Reports />} />
            </Route>

            {/* Error Routes */}
            <Route path={ROUTES.UNAUTHORIZED} element={<Unauthorized />} />
            <Route path={ROUTES.NOT_FOUND} element={<NotFound />} />
            <Route path="*" element={<NotFound />} />

            {/* Root redirect */}
            <Route path="/" element={
              isAuthenticated
                ? <Navigate to={getRoleBasedRoute(user?.role)} />
                : <Navigate to={ROUTES.LOGIN} />
            } />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </div>
  );
};
