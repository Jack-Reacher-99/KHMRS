import { useEffect, useState, useCallback } from 'react';
import {
  Typography,
  Paper,
  Box,
  Button,
  Grid,
  IconButton,
  Chip,
  Alert,
  InputAdornment,
  Tooltip,
  TextField,
  Card,
  CardContent,
  Collapse,
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  Search,
  Business,
  Phone,
  Email,
  LocationOn,
  BusinessCenter,
  Public,
  ExpandMore,
  ExpandLess,
  Refresh,
} from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchTravelCompanies,
  deleteTravelCompany,
} from '../../store/slices/travelCompanySlice';
import DataTable from '../../components/common/DataTable';
import TravelCompanyFormDialog from '../../components/travelCompany/TravelCompanyFormDialog';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import toast from 'react-hot-toast';
import {
  PageHeader,
  StatsCard,
  CollapsibleSection,
  SearchFilters,
  DataTableSection
} from './common';

const TravelCompaniesManagement = () => {
  const dispatch = useDispatch();
  const { items: travelCompanies, loading, error } = useSelector((state) => state.travelCompanies || {});

  // Local state for data management
  const [travelCompanyList, setTravelCompanyList] = useState([]);
  const [open, setOpen] = useState(false);
  const [editingCompany, setEditingCompany] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [deleteDialog, setDeleteDialog] = useState({ open: false, company: null });

  useEffect(() => {
    dispatch(fetchTravelCompanies());
  }, [dispatch]);

  // Update local state when Redux state changes
  useEffect(() => {
    if (travelCompanies?.data) {
      setTravelCompanyList(travelCompanies.data);
    }
  }, [travelCompanies]);

  // Calculate travel company statistics
  const totalCompanies = travelCompanyList.length;
  const activeCompanies = travelCompanyList.filter(company => company.status === 'ACTIVE').length;

  const handleOpen = useCallback((company = null) => {
    setEditingCompany(company);
    setOpen(true);
  }, []);

  const handleClose = useCallback(() => {
    setOpen(false);
    setEditingCompany(null);
  }, []);

  const handleDelete = useCallback((company) => {
    setDeleteDialog({ open: true, company });
  }, []);


  const handleConfirmDelete = async () => {
    const { company } = deleteDialog;
    try {
      await dispatch(deleteTravelCompany(company._id)).unwrap();
      toast.success('Travel company deleted successfully');
      setDeleteDialog({ open: false, company: null });
      // Refresh the data after deletion
      dispatch(fetchTravelCompanies());
    } catch (error) {
      toast.error(typeof error === 'string' ? error : 'Failed to delete travel company');
    }
  };

  const handleCloseDeleteDialog = () => {
    setDeleteDialog({ open: false, company: null });
  };

  const filteredCompanies = Array.isArray(travelCompanyList)
    ? travelCompanyList.filter(company =>
      company.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      company.contactPerson?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      company.email?.toLowerCase().includes(searchTerm.toLowerCase())
    )
    : [];

  const columns = [
    { accessorKey: 'name', header: 'Company Name', size: 200 },
    {
      accessorKey: 'contactPerson',
      header: 'Contact Person',
      size: 150,
      Cell: ({ cell }) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Business sx={{ fontSize: 16, color: 'primary.main' }} />
          <Typography variant="body2" fontWeight={500}>
            {cell.getValue()}
          </Typography>
        </Box>
      ),
    },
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
      accessorKey: 'phone',
      header: 'Phone',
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
      accessorKey: 'city',
      header: 'Location',
      size: 150,
      Cell: ({ cell, row }) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <LocationOn sx={{ fontSize: 16, color: 'primary.main' }} />
          <Typography variant="body2">
            {cell.getValue()}, {row.original.country}
          </Typography>
        </Box>
      ),
    },
    {
      accessorKey: 'licenseNumber',
      header: 'License #',
      size: 120,
      Cell: ({ cell }) => (
        <Typography variant="body2" fontFamily="monospace">
          {cell.getValue()}
        </Typography>
      ),
    },
    {
      accessorKey: 'actions',
      header: 'Actions',
      size: 120,
      Cell: ({ cell }) => (
        <Box>
          <Tooltip title="Edit Company">
            <IconButton
              size="small"
              onClick={() => handleOpen(cell.row.original)}
              color="primary"
            >
              <Edit />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete Company">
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
        title="Travel Companies Management"
        subtitle="Manage and monitor all travel companies"
        onClick={handleOpen}
        text="Add Travel Company"
        ariaLabel="Add new travel company"
        icon={<BusinessCenter />}
      />

      {/* Stats Section */}
      <CollapsibleSection
        title="Travel Companies Statistics"
        variant="primary"
        defaultExpanded={true}
      >
        <Grid container spacing={2}>
          <Grid item xs={6} sm={3}>
            <StatsCard
              title="Total Companies"
              value={totalCompanies}
              icon={Business}
              color="primary"
            />
          </Grid>
          <Grid item xs={6} sm={3}>
            <StatsCard
              title="Active Companies"
              value={activeCompanies}
              icon={Public}
              color="success"
            />
          </Grid>
          <Grid item xs={6} sm={3}>
            <StatsCard
              title="Inactive Companies"
              value={totalCompanies - activeCompanies}
              icon={BusinessCenter}
              color="warning"
            />
          </Grid>
          <Grid item xs={6} sm={3}>
            <StatsCard
              title="Avg. Discount"
              value={`${totalCompanies > 0 ? Math.round(filteredCompanies.reduce((sum, c) => sum + (c.discount_percentage || 0), 0) / totalCompanies) : 0}%`}
              icon={LocationOn}
              color="info"
            />
          </Grid>
        </Grid>
      </CollapsibleSection>

      {/* Filters Section */}
      <CollapsibleSection
        title={`Search & Filters (${filteredCompanies.length} results)`}
        variant="secondary"
        defaultExpanded={true}
      >
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={8}>
            <TextField
              fullWidth
              size="small"
              placeholder="Search by company name, contact person, or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              sx={{ minWidth: '70vw' }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search sx={{ color: 'text.secondary', fontSize: 18 }} />
                  </InputAdornment>
                ),
              }}
              aria-label="Search travel companies"
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <Button
              fullWidth
              variant="text"
              startIcon={<Refresh />}
              onClick={() => dispatch(fetchTravelCompanies())}
              size="small"
              aria-label="Refresh travel companies data"
            >
              Refresh
            </Button>
          </Grid>
        </Grid>
      </CollapsibleSection>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {typeof error === 'string' ? error : 'An error occurred while loading travel companies'}
        </Alert>
      )}

      {/* Table Section */}
      <CollapsibleSection
        title={`Travel Companies Data (${filteredCompanies.length})`}
        variant="info"
        defaultExpanded={true}
      >
        <DataTableSection
          data={filteredCompanies}
          columns={columns}
          isLoading={loading}
          error={error}
          emptyMessage="No travel companies found matching your criteria"
          enableVirtualization={filteredCompanies.length > 100}
          virtualHeight={500}
        />
      </CollapsibleSection>

      {/* Travel Company Form Dialog */}
      <TravelCompanyFormDialog
        open={open}
        onClose={handleClose}
        editingCompany={editingCompany}
        onSuccess={() => dispatch(fetchTravelCompanies())}
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmationDialog
        open={deleteDialog.open}
        onClose={handleCloseDeleteDialog}
        onConfirm={handleConfirmDelete}
        title="Delete Travel Company"
        message={`Are you sure you want to delete travel company "${deleteDialog.company?.name}"? This action cannot be undone.`}
        confirmText="Delete Company"
        confirmColor="error"
        icon={<Delete />}
      />
    </Box>
  );
};

export default TravelCompaniesManagement;