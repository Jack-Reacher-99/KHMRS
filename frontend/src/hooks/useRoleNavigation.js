import {
  Dashboard as DashboardIcon,
  Event as ReservationIcon,
  MeetingRoom as RoomIcon,
  Business as PropertyIcon,
  People as PeopleIcon,
  Assessment as ReportIcon,
  Settings as SettingsIcon,
  Book as BookIcon,
  ExitToApp as CheckOutIcon,
  Login as CheckInIcon,
  CardTravel as TravelIcon,
  Payment as PaymentIcon,
} from '@mui/icons-material';
import { USER_ROLES } from '../constants';

export const useRoleNavigation = (userRole) => {
  const navigationConfig = {
    [USER_ROLES.ADMIN]: [
      { text: 'Dashboard', icon: DashboardIcon, path: '/admin/dashboard' },
      { text: 'Properties', icon: PropertyIcon, path: '/admin/properties' },
      { text: 'Rooms', icon: RoomIcon, path: '/admin/rooms' },
      { text: 'Reservations', icon: ReservationIcon, path: '/admin/reservations' },
      { text: 'Customers', icon: PeopleIcon, path: '/admin/customers' },
      { text: 'Users', icon: PeopleIcon, path: '/admin/users' },
      { text: 'Travel Companies', icon: TravelIcon, path: '/admin/travel-companies' },
      { text: 'Reports', icon: ReportIcon, path: '/admin/reports' },
    ],
    [USER_ROLES.MANAGER]: [
      { text: 'Dashboard', icon: DashboardIcon, path: '/manager/dashboard' },
      { text: 'Reservations', icon: ReservationIcon, path: '/manager/reservations' },
      { text: 'Reports', icon: ReportIcon, path: '/manager/reports' },
      { text: 'Revenue', icon: PaymentIcon, path: '/manager/revenue' },
      { text: 'Staff', icon: PeopleIcon, path: '/manager/staff' },
    ],
    [USER_ROLES.CLERK]: [
      { text: 'Dashboard', icon: DashboardIcon, path: '/clerk/dashboard' },
      { text: 'Check-In', icon: CheckInIcon, path: '/clerk/checkin' },
      { text: 'Check-Out', icon: CheckOutIcon, path: '/clerk/checkout' },
      { text: 'Reservations', icon: ReservationIcon, path: '/clerk/reservations' },
    ],
    [USER_ROLES.CUSTOMER]: [
      { text: 'Dashboard', icon: DashboardIcon, path: '/customer/dashboard' },
      { text: 'My Reservations', icon: ReservationIcon, path: '/customer/reservations' },
      { text: 'Book Room', icon: BookIcon, path: '/customer/book' },
      { text: 'Profile', icon: SettingsIcon, path: '/customer/profile' },
    ],
  };

  return navigationConfig[userRole] || [];
};
