import { useState, useEffect, useCallback } from 'react';
import { Box, Grid, Alert, Typography, Chip, Tooltip, IconButton } from '@mui/material';
import { Add, PersonAdd, AdminPanelSettings, SupervisorAccount, Group, People, Delete, Edit, Email, Person, SupportAgent, PersonOutline } from '@mui/icons-material';
import DataTable from '../../components/common/DataTable';
import UserFormDialog from '../../components/user/UserFormDialog';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { userService } from '../../services/userService';
import {
  PageHeader,
  StatsCard,
  CollapsibleSection,
  SearchFilters,
  DataTableSection
} from './common';

const UsersManagement = () => {

  // Local state for data management
  const [userList, setUserList] = useState([]);
  const [open, setOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [deleteDialog, setDeleteDialog] = useState({ open: false, user: null });

  useEffect(() => {
    // Fetch users using service instead of Redux slice
    const loadUsers = async () => {
      try {
        const response = await userService.getAllUsers();
        if (response.success) {
          setUserList(response.data || []);
        }
      } catch (error) {
        console.error('Error fetching users:', error);
        toast.error('Failed to fetch users');
      }
    };
    loadUsers();
  }, []);


  // Calculate user statistics
  const totalUsers = userList.length;
  const adminUsers = userList.filter(user => user.role === 'ADMIN').length;
  const activeUsers = userList.filter(user => user.status === 'ACTIVE').length;

  const handleOpen = useCallback((user = null) => {
    setEditingUser(user);
    setOpen(true);
  }, []);

  const handleClose = useCallback(() => {
    setOpen(false);
    setEditingUser(null);
  }, []);

  const handleDelete = useCallback((user) => {
    setDeleteDialog({ open: true, user });
  }, []);


  const handleConfirmDelete = async () => {
    const { user } = deleteDialog;
    try {
      await userService.deleteUser(user._id);
      toast.success('User deleted successfully');
      setDeleteDialog({ open: false, user: null });
      // Refresh data after deletion
      const response = await userService.getAllUsers();
      if (response.success) {
        setUserList(response.data || []);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete user');
    }
  };

  const handleCloseDeleteDialog = () => {
    setDeleteDialog({ open: false, user: null });
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case 'ADMIN':
        return <AdminPanelSettings sx={{ fontSize: 16 }} />;
      case 'MANAGER':
        return <SupervisorAccount sx={{ fontSize: 16 }} />;
      case 'CLERK':
        return <SupportAgent sx={{ fontSize: 16 }} />;
      default:
        return <PersonOutline sx={{ fontSize: 16 }} />;
    }
  };

  const getRoleColor = (role) => {
    switch (role) {
      case 'ADMIN':
        return 'error';
      case 'MANAGER':
        return 'warning';
      case 'CLERK':
        return 'info';
      default:
        return 'default';
    }
  };

  const filteredUsers = userList.filter(user =>
    user.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.last_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const columns = [
    {
      accessorKey: 'username',
      header: 'Username',
      size: 150,
      Cell: ({ cell }) => (
        <Typography variant="body2" fontFamily="monospace" fontWeight={500}>
          {cell.getValue()}
        </Typography>
      ),
    },
    {
      accessorKey: 'first_name',
      header: 'Name',
      size: 180,
      Cell: ({ cell, row }) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Person sx={{ fontSize: 16, color: 'primary.main' }} />
          <Typography variant="body2" fontWeight={500}>
            {cell.getValue()} {row.original.last_name}
          </Typography>
        </Box>
      ),
    },
    {
      accessorKey: 'email',
      header: 'Email',
      size: 220,
      Cell: ({ cell }) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Email sx={{ fontSize: 16, color: 'primary.main' }} />
          <Typography variant="body2" color="primary">
            {cell.getValue()}
          </Typography>
        </Box>
      ),
    },
    {
      accessorKey: 'role',
      header: 'Role',
      size: 120,
      Cell: ({ cell }) => (
        <Chip
          icon={getRoleIcon(cell.getValue())}
          label={cell.getValue()}
          color={getRoleColor(cell.getValue())}
          size="small"
          variant="outlined"
        />
      ),
    },
    {
      accessorKey: 'phone',
      header: 'Phone',
      size: 150,
    },
    {
      accessorKey: 'createdAt',
      header: 'Created',
      size: 150,
      Cell: ({ cell }) => {
        const date = cell.getValue();
        return date ? format(new Date(date), 'MMM dd, yyyy') : '-';
      },
    },
    {
      accessorKey: 'actions',
      header: 'Actions',
      size: 120,
      Cell: ({ cell }) => (
        <Box>
          <Tooltip title="Edit User">
            <IconButton
              size="small"
              onClick={() => handleOpen(cell.row.original)}
              color="primary"
            >
              <Edit />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete User">
            <IconButton
              size="small"
              onClick={() => handleDelete(cell.row.original._id)}
              color="error"
            >
              <Delete />
            </IconButton>
          </Tooltip>
        </Box>
      ),
    },
  ];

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
        title="User Management"
        subtitle="Manage and monitor all system users"
        onClick={handleOpen}
        text="Add User"
        ariaLabel="Add new user"
        icon={<PersonAdd />}
      />

      {/* Stats Section */}
      <CollapsibleSection
        title="User Statistics"
        variant="primary"
        defaultExpanded={true}
      >
        <Grid container spacing={2}>
          <Grid item xs={6} sm={3}>
            <StatsCard
              title="Total Users"
              value={totalUsers}
              icon={People}
              color="primary"
            />
          </Grid>
          <Grid item xs={6} sm={3}>
            <StatsCard
              title="Administrators"
              value={adminUsers}
              icon={AdminPanelSettings}
              color="error"
            />
          </Grid>
          <Grid item xs={6} sm={3}>
            <StatsCard
              title="Active Users"
              value={activeUsers}
              icon={Group}
              color="success"
            />
          </Grid>
          <Grid item xs={6} sm={3}>
            <StatsCard
              title="Other Roles"
              value={totalUsers - adminUsers}
              icon={SupervisorAccount}
              color="warning"
            />
          </Grid>
        </Grid>
      </CollapsibleSection>

      {/* Filters Section */}
      <CollapsibleSection
        title={`Search & Filters (${filteredUsers.length} results)`}
        variant="secondary"
        defaultExpanded={true}
      >
        <SearchFilters
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          onRefresh={async () => {
            try {
              const response = await userService.getAllUsers();
              if (response.success) {
                setUserList(response.data || []);
              }
            } catch (error) {
              console.error('Error refreshing users:', error);
              toast.error('Failed to refresh users');
            }
          }}
          placeholder="Search by username, name, or email..."
          refreshLabel="Refresh"
          searchAriaLabel="Search users"
          refreshAriaLabel="Refresh users data"
        />
      </CollapsibleSection>

      {/* Table Section */}
      <CollapsibleSection
        title={`Users Data (${filteredUsers.length})`}
        variant="info"
        defaultExpanded={true}
      >
        <DataTableSection
          data={filteredUsers}
          columns={columns}
          isLoading={false}
          error={null}
          emptyMessage="No users found matching your criteria"
          enableVirtualization={filteredUsers.length > 100}
          virtualHeight={500}
        />
      </CollapsibleSection>

      {/* User Form Dialog */}
      <UserFormDialog
        open={open}
        onClose={handleClose}
        editingUser={editingUser}
        onSuccess={async () => {
          try {
            const response = await userService.getAllUsers();
            if (response.success) {
              setUserList(response.data || []);
            }
          } catch (error) {
            console.error('Error refreshing users after success:', error);
          }
        }}
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmationDialog
        open={deleteDialog.open}
        onClose={handleCloseDeleteDialog}
        onConfirm={handleConfirmDelete}
        title="Delete User"
        message={`Are you sure you want to delete user "${deleteDialog.user?.username}"? This action cannot be undone.`}
        confirmText="Delete User"
        confirmColor="error"
        icon={<Delete />}
      />
    </Box>
  );
};

export default UsersManagement;