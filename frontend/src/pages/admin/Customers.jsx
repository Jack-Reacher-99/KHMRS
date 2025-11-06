import { useState, useEffect, useCallback } from 'react';
import { Box, Grid, Alert, Typography, IconButton, Tooltip } from '@mui/material';
import { Add, PersonAdd, People, Person, CreditCard, Delete, Edit, Email, Phone } from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCustomers, deleteCustomer } from '../../store/slices/customerSlice';
import DataTable from '../../components/common/DataTable';
import CustomerFormDialog from '../../components/customer/CustomerFormDialog';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import {
  PageHeader,
  StatsCard,
  CollapsibleSection,
  SearchFilters,
  DataTableSection
} from './common';

const CustomersManagement = () => {
  const dispatch = useDispatch();
  const { items: customers, loading, error } = useSelector((state) => state.customers);

  // Local state for data management
  const [customerList, setCustomerList] = useState([]);
  const [open, setOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [deleteDialog, setDeleteDialog] = useState({ open: false, customer: null });

  useEffect(() => {
    dispatch(fetchCustomers());
  }, [dispatch]);

  // Update local state when Redux state changes
  useEffect(() => {
    if (customers?.data) {
      setCustomerList(customers.data);
    }
  }, [customers]);

  // Calculate customer statistics
  const totalCustomers = customerList.length;
  const activeCustomers = customerList.filter(customer => customer.status === 'ACTIVE').length;
  const newCustomersThisMonth = customerList.filter(customer => {
    const createdDate = new Date(customer.createdAt);
    const now = new Date();
    return createdDate.getMonth() === now.getMonth() && createdDate.getFullYear() === now.getFullYear();
  }).length;

  const handleOpen = useCallback((customer = null) => {
    setEditingCustomer(customer);
    setOpen(true);
  }, []);

  const handleClose = useCallback(() => {
    setOpen(false);
    setEditingCustomer(null);
  }, []);

  const handleDelete = useCallback((customer) => {
    setDeleteDialog({ open: true, customer });
  }, []);


  const handleConfirmDelete = async () => {
    const { customer } = deleteDialog;
    try {
      await dispatch(deleteCustomer(customer._id)).unwrap();
      toast.success('Customer deleted successfully');
      setDeleteDialog({ open: false, customer: null });
      // Refresh the data after deletion
      dispatch(fetchCustomers());
    } catch (error) {
      toast.error(typeof error === 'string' ? error : 'Failed to delete customer');
    }
  };

  const handleCloseDeleteDialog = () => {
    setDeleteDialog({ open: false, customer: null });
  };

  const filteredCustomers = Array.isArray(customerList)
    ? customerList.filter(customer =>
      customer.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.NIC?.toLowerCase().includes(searchTerm.toLowerCase())
    )
    : [];

  const columns = [
    { accessorKey: 'NIC', header: 'NIC', size: 150 },
    {
      accessorKey: 'first_name',
      header: 'First Name',
      size: 150,
      Cell: ({ cell }) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Person sx={{ fontSize: 16, color: 'primary.main' }} />
          <Typography variant="body2" fontWeight={500}>
            {cell.getValue()}
          </Typography>
        </Box>
      ),
    },
    { accessorKey: 'last_name', header: 'Last Name', size: 150 },
    {
      accessorKey: 'email',
      header: 'Email',
      size: 200,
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
      accessorKey: 'contact_no',
      header: 'Contact Number',
      size: 150,
      Cell: ({ cell }) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Phone sx={{ fontSize: 16, color: 'primary.main' }} />
          <Typography variant="body2">
            {cell.getValue()}
          </Typography>
        </Box>
      ),
    },
    {
      accessorKey: 'create_date',
      header: 'Created Date',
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
          <Tooltip title="Edit Customer">
            <IconButton
              size="small"
              onClick={() => handleOpen(cell.row.original)}
              color="primary"
            >
              <Edit />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete Customer">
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
        title="Customer Management"
        subtitle="Manage and monitor all hotel customers"
        onClick={handleOpen}
        text="Add Customer"
        ariaLabel="Add new Customer"
        icon={<PersonAdd />}
      />

      {/* Stats Section */}
      <CollapsibleSection
        title="Customer Statistics"
        variant="primary"
        defaultExpanded={true}
      >
        <Grid container spacing={2}>
          <Grid item xs={6} sm={3}>
            <StatsCard
              title="Total Customers"
              value={totalCustomers}
              icon={People}
              color="primary"
            />
          </Grid>
          <Grid item xs={6} sm={3}>
            <StatsCard
              title="Active Customers"
              value={activeCustomers}
              icon={Person}
              color="success"
            />
          </Grid>
          <Grid item xs={6} sm={3}>
            <StatsCard
              title="New This Month"
              value={newCustomersThisMonth}
              icon={PersonAdd}
              color="warning"
            />
          </Grid>
          <Grid item xs={6} sm={3}>
            <StatsCard
              title="Inactive Customers"
              value={totalCustomers - activeCustomers}
              icon={CreditCard}
              color="info"
            />
          </Grid>
        </Grid>
      </CollapsibleSection>

      {/* Filters Section */}
      <CollapsibleSection
        title={`Search & Filters (${filteredCustomers.length} results)`}
        variant="secondary"
        defaultExpanded={true}
      >
        <SearchFilters
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          onRefresh={() => dispatch(fetchCustomers())}
          placeholder="Search by name, email, or NIC..."
          refreshLabel="Refresh"
          searchAriaLabel="Search customers"
          refreshAriaLabel="Refresh customers data"
        />
      </CollapsibleSection>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {typeof error === 'string' ? error : 'An error occurred while loading customers'}
        </Alert>
      )}

      {/* Table Section */}
      <CollapsibleSection
        title={`Customer Data (${filteredCustomers.length})`}
        variant="info"
        defaultExpanded={true}
      >
        <DataTableSection
          data={filteredCustomers}
          columns={columns}
          isLoading={loading}
          error={error}
          emptyMessage="No customers found matching your criteria"
          enableVirtualization={filteredCustomers.length > 100}
          virtualHeight={500}
        />
      </CollapsibleSection>

      {/* Customer Form Dialog */}
      <CustomerFormDialog
        open={open}
        onClose={handleClose}
        editingCustomer={editingCustomer}
        onSuccess={() => dispatch(fetchCustomers())}
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmationDialog
        open={deleteDialog.open}
        onClose={handleCloseDeleteDialog}
        onConfirm={handleConfirmDelete}
        title="Delete Customer"
        message={`Are you sure you want to delete customer "${deleteDialog.customer?.first_name} ${deleteDialog.customer?.last_name}"? This action cannot be undone.`}
        confirmText="Delete Customer"
        confirmColor="error"
        icon={<Delete />}
      />
    </Box>
  );
};

export default CustomersManagement;