import { useEffect, useState } from 'react';
import {
  Typography,
  Paper,
  Box,
  Grid,
  IconButton,
  Chip,
  Alert,
  useTheme,
  alpha,
  InputAdornment,
  Tooltip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Card,
  CardContent,
  Avatar,
} from '@mui/material';
import {
  Person,
  Search,
  Refresh,
  Email,
  Phone,
  CalendarToday,
  Work,
  AdminPanelSettings,
  SupervisorAccount,
  BusinessCenter,
} from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import { fetchUsers } from '../../store/slices/userSlice';
import DataTable from '../../components/common/DataTable';
import { format } from 'date-fns';
import {
  PageHeader,
  StatsCard,
  CollapsibleSection,
  DataTableSection
} from '../admin/common';

const ManagerStaff = () => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const { items: users, loading, error } = useSelector((state) => state.users);

  // Local state for data management
  const [userList, setUserList] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');

  useEffect(() => {
    dispatch(fetchUsers());
  }, [dispatch]);

  // Update local state when Redux state changes
  useEffect(() => {
    if (users?.data) {
      setUserList(users.data);
    }
  }, [users]);

  const getRoleColor = (role) => {
    const colors = {
      ADMIN: 'error',
      MANAGER: 'warning',
      CLERK: 'info',
      CUSTOMER: 'success',
      TRAVEL_COMPANY: 'primary',
    };
    return colors[role] || 'default';
  };

  const getRoleIcon = (role) => {
    const icons = {
      ADMIN: <AdminPanelSettings />,
      MANAGER: <SupervisorAccount />,
      CLERK: <Work />,
      CUSTOMER: <Person />,
      TRAVEL_COMPANY: <BusinessCenter />,
    };
    return icons[role] || <Person />;
  };

  const filteredUsers = Array.isArray(userList)
    ? userList.filter(user => {
      const matchesSearch = user.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesRole = roleFilter === 'ALL' || user.role === roleFilter;
      return matchesSearch && matchesRole;
    })
    : [];

  // Filter only clerks for the staff page
  const clerkUsers = filteredUsers.filter(user => user.role === 'CLERK');

  const columns = [
    {
      accessorKey: 'profile',
      header: 'Profile',
      size: 80,
      Cell: ({ cell }) => {
        const user = cell.row.original;
        return (
          <Avatar
            sx={{
              bgcolor: theme.palette.primary.main,
              width: 40,
              height: 40
            }}
          >
            {user.first_name?.[0]}{user.last_name?.[0]}
          </Avatar>
        );
      },
    },
    {
      accessorKey: 'name',
      header: 'Name',
      size: 200,
      Cell: ({ cell }) => {
        const user = cell.row.original;
        return (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Person sx={{ fontSize: 18, color: 'primary.main' }} />
            <Box>
              <Typography variant="body2" fontWeight={600}>
                {user.first_name} {user.last_name}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {user.email}
              </Typography>
            </Box>
          </Box>
        );
      },
    },
    {
      accessorKey: 'role',
      header: 'Role',
      size: 120,
      Cell: ({ cell }) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {getRoleIcon(cell.getValue())}
          <Chip
            label={cell.getValue()}
            color={getRoleColor(cell.getValue())}
            size="small"
            sx={{
              fontWeight: 600,
              fontSize: '0.75rem',
              minWidth: 80
            }}
          />
        </Box>
      ),
    },
    {
      accessorKey: 'contact',
      header: 'Contact',
      size: 180,
      Cell: ({ cell }) => {
        const user = cell.row.original;
        return (
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
              <Email sx={{ fontSize: 16, color: 'text.secondary' }} />
              <Typography variant="caption" color="text.secondary">
                {user.email}
              </Typography>
            </Box>
            {user.phone && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Phone sx={{ fontSize: 16, color: 'text.secondary' }} />
                <Typography variant="caption" color="text.secondary">
                  {user.phone}
                </Typography>
              </Box>
            )}
          </Box>
        );
      },
    },
    {
      accessorKey: 'created_at',
      header: 'Joined',
      size: 120,
      Cell: ({ cell }) => {
        const date = cell.getValue();
        return (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <CalendarToday sx={{ fontSize: 16, color: 'text.secondary' }} />
            <Typography variant="body2" fontWeight={500}>
              {date ? format(new Date(date), 'MMM dd, yyyy') : '-'}
            </Typography>
          </Box>
        );
      },
    },
    {
      accessorKey: 'status',
      header: 'Status',
      size: 100,
      Cell: ({ cell }) => (
        <Chip
          label={cell.getValue() || 'Active'}
          color="success"
          size="small"
          sx={{
            fontWeight: 600,
            fontSize: '0.75rem',
            minWidth: 70
          }}
        />
      ),
    },
  ];

  // Calculate staff statistics
  const totalStaff = filteredUsers.length;
  const clerkCount = filteredUsers.filter(u => u.role === 'CLERK').length;
  const managerCount = filteredUsers.filter(u => u.role === 'MANAGER').length;
  const adminCount = filteredUsers.filter(u => u.role === 'ADMIN').length;

  return (
    <Box
      sx={{
        width: '100%',
        p: { xs: 1.5, sm: 2 },
        maxHeight: '78vh',
        overflowY: 'auto'
      }}
    >
      {/* Page Header */}
      <PageHeader
        title="Staff Management"
        subtitle="Monitor and manage hotel staff members"
      />

      {/* Stats Section */}
      <CollapsibleSection
        title="Staff Statistics"
        variant="primary"
        defaultExpanded={true}
      >
        <Grid container spacing={2}>
          <Grid item xs={6} sm={3}>
            <StatsCard
              title="Total Staff"
              value={totalStaff}
              icon={Person}
              color="primary"
            />
          </Grid>
          <Grid item xs={6} sm={3}>
            <StatsCard
              title="Clerks"
              value={clerkCount}
              icon={Work}
              color="info"
            />
          </Grid>
          <Grid item xs={6} sm={3}>
            <StatsCard
              title="Managers"
              value={managerCount}
              icon={SupervisorAccount}
              color="warning"
            />
          </Grid>
          <Grid item xs={6} sm={3}>
            <StatsCard
              title="Admins"
              value={adminCount}
              icon={AdminPanelSettings}
              color="error"
            />
          </Grid>
        </Grid>
      </CollapsibleSection>

      {/* Filters Section */}
      <CollapsibleSection
        title={`Staff Directory (${clerkUsers.length} clerks)`}
        variant="secondary"
        defaultExpanded={true}
      >
        <Grid container spacing={2} alignItems="center" sx={{ mb: 3 }}>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              size="small"
              placeholder="Search by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search sx={{ color: 'text.secondary', fontSize: 18 }} />
                  </InputAdornment>
                ),
              }}
              aria-label="Search staff"
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <FormControl fullWidth size="small">
              <InputLabel>Role Filter</InputLabel>
              <Select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                label="Role Filter"
                aria-label="Filter by staff role"
              >
                <MenuItem value="ALL">All Roles</MenuItem>
                <MenuItem value="CLERK">Clerks</MenuItem>
                <MenuItem value="MANAGER">Managers</MenuItem>
                <MenuItem value="ADMIN">Admins</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={2}>
            <IconButton
              onClick={() => dispatch(fetchUsers())}
              sx={{
                bgcolor: alpha(theme.palette.primary.main, 0.1),
                '&:hover': {
                  bgcolor: alpha(theme.palette.primary.main, 0.2),
                },
                width: '100%',
                height: 40,
                borderRadius: 1,
              }}
              aria-label="Refresh staff data"
            >
              <Refresh />
            </IconButton>
          </Grid>
        </Grid>

        {error && (
          <Alert
            severity="error"
            sx={{
              mb: 3,
              borderRadius: 2,
              backdropFilter: 'blur(10px)',
            }}
          >
            {typeof error === 'string' ? error : 'An error occurred while loading staff data'}
          </Alert>
        )}

        {/* Staff Table */}
        <DataTableSection
          data={clerkUsers}
          columns={columns}
          isLoading={loading}
          error={error}
          emptyMessage="No clerks found matching your criteria"
          enableVirtualization={clerkUsers.length > 50}
          virtualHeight={400}
        />
      </CollapsibleSection>
    </Box>
  );
};

export default ManagerStaff;