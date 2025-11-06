import { useEffect, useState } from 'react';
import {
  Typography,
  Paper,
  Box,
  Button,
  Grid,
  IconButton,
  Alert,
  useTheme,
  alpha,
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
  LocationOn,
  Home,
  BusinessCenter,
  LocationCity,
  ExpandMore,
  ExpandLess,
  Refresh,
  FilterList,
} from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchProperties,
  deleteProperty,
} from '../../store/slices/propertySlice';
import DataTable from '../../components/common/DataTable';
import PropertyFormDialog from '../../components/property/PropertyFormDialog';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import toast from 'react-hot-toast';
import {
  PageHeader,
  StatsCard,
  CollapsibleSection,
  SearchFilters,
  DataTableSection
} from './common';

const PropertiesManagement = () => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const { items: properties, loading, error } = useSelector((state) => state.properties);

  // Local state for data management
  const [propertyList, setPropertyList] = useState([]);
  const [open, setOpen] = useState(false);
  const [editingProperty, setEditingProperty] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [deleteDialog, setDeleteDialog] = useState({ open: false, property: null });

  useEffect(() => {
    dispatch(fetchProperties());
  }, [dispatch]);

  // Update local state when Redux state changes
  useEffect(() => {
    if (properties?.data) {
      setPropertyList(properties.data);
    }
  }, [properties]);

  // Calculate property statistics
  const totalProperties = propertyList.length;
  const activeProperties = propertyList.filter(property => property.status === 'ACTIVE').length;

  const handleOpen = (property = null) => {
    setEditingProperty(property);
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setEditingProperty(null);
  };

  const handleDelete = (property) => {
    setDeleteDialog({ open: true, property });
  };

  const handleConfirmDelete = async () => {
    const { property } = deleteDialog;
    try {
      await dispatch(deleteProperty(property._id)).unwrap();
      toast.success('Property deleted successfully');
      setDeleteDialog({ open: false, property: null });
      // Refresh the data after deletion
      dispatch(fetchProperties());
    } catch (error) {
      toast.error(typeof error === 'string' ? error : 'Failed to delete property');
    }
  };

  const handleCloseDeleteDialog = () => {
    setDeleteDialog({ open: false, property: null });
  };


  const filteredProperties = Array.isArray(propertyList)
    ? propertyList.filter(property =>
        property.property_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        property.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        property.contact_no?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : [];

  const columns = [
    {
      accessorKey: 'property_name',
      header: 'Property Name',
      size: 250,
      Cell: ({ cell }) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Business sx={{ fontSize: 18, color: 'primary.main' }} />
          <Box>
            <Typography variant="body2" fontWeight={600}>
              {cell.getValue()}
            </Typography>
          </Box>
        </Box>
      ),
    },
    {
      accessorKey: 'location',
      header: 'Location',
      size: 250,
      Cell: ({ cell }) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <LocationOn sx={{ fontSize: 16, color: 'text.secondary' }} />
          <Typography variant="body2">
            {cell.getValue()}
          </Typography>
        </Box>
      ),
    },
    {
      accessorKey: 'contact_no',
      header: 'Contact Number',
      size: 180,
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
      accessorKey: 'actions',
      header: 'Actions',
      size: 120,
      Cell: ({ cell }) => (
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Tooltip title="Edit Property">
            <IconButton
              size="small"
              onClick={() => handleOpen(cell.row.original)}
              sx={{
                color: 'primary.main',
                bgcolor: alpha(theme.palette.primary.main, 0.1),
                '&:hover': {
                  bgcolor: alpha(theme.palette.primary.main, 0.2),
                  transform: 'scale(1.1)',
                },
                transition: 'all 0.2s ease',
              }}
            >
              <Edit fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete Property">
            <IconButton
              size="small"
              onClick={() => handleDelete(cell.row.original._id)}
              sx={{
                color: 'error.main',
                bgcolor: alpha(theme.palette.error.main, 0.1),
                '&:hover': {
                  bgcolor: alpha(theme.palette.error.main, 0.2),
                  transform: 'scale(1.1)',
                },
                transition: 'all 0.2s ease',
              }}
            >
              <Delete fontSize="small" />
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
        title="Properties Management"
        subtitle="Manage and monitor all hotel properties"
        onClick={handleOpen}
        text="Add Property"
        ariaLabel="Add new property"
        icon={<Home />}
      />

      {/* Stats Section */}
      <CollapsibleSection
        title="Property Overview"
        variant="primary"
        defaultExpanded={true}
      >
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <StatsCard
              title="Total Properties"
              value={totalProperties}
              icon={Business}
              color="primary"
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <StatsCard
              title="Active Properties"
              value={activeProperties}
              icon={LocationCity}
              color="success"
            />
          </Grid>
        </Grid>
      </CollapsibleSection>

      {/* Filters Section */}
      <CollapsibleSection
        title={`Search & Filters (${filteredProperties.length} results)`}
        variant="secondary"
        defaultExpanded={true}
      >
        <SearchFilters
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          onRefresh={() => dispatch(fetchProperties())}
          placeholder="Search properties by name, location, or contact..."
          refreshLabel="Refresh"
          searchAriaLabel="Search properties"
          refreshAriaLabel="Refresh properties data"
        />
      </CollapsibleSection>

      {error && (
        <Alert
          severity="error"
          sx={{
            mb: 3,
            borderRadius: 2,
            backdropFilter: 'blur(10px)',
          }}
        >
          {typeof error === 'string' ? error : 'An error occurred while loading properties'}
        </Alert>
      )}

      {/* Table Section */}
      <CollapsibleSection
        title={`Properties List (${filteredProperties.length})`}
        variant="info"
        defaultExpanded={true}
      >
        <DataTableSection
          data={filteredProperties}
          columns={columns}
          isLoading={loading}
          error={error}
          emptyMessage="No properties found matching your criteria"
          enableVirtualization={filteredProperties.length > 100}
          virtualHeight={500}
        />
      </CollapsibleSection>

      {/* Property Form Dialog */}
      <PropertyFormDialog
        open={open}
        onClose={handleClose}
        editingProperty={editingProperty}
        onSuccess={() => dispatch(fetchProperties())}
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmationDialog
        open={deleteDialog.open}
        onClose={handleCloseDeleteDialog}
        onConfirm={handleConfirmDelete}
        title="Delete Property"
        message={`Are you sure you want to delete "${deleteDialog.property?.property_name}"? This action cannot be undone.`}
        confirmText="Delete Property"
        confirmColor="error"
        icon={<Delete />}
      />
    </Box>
  );
};

export default PropertiesManagement;
