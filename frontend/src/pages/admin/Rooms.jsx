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
  Collapse,
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  Search,
  Hotel,
  MeetingRoom,
  KingBed,
  Business,
  Refresh,
  CheckCircle,
  Cancel,
  ExpandMore,
  ExpandLess,
} from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchRooms,
  deleteRoom,
} from '../../store/slices/roomSlice';
import { fetchProperties } from '../../store/slices/propertySlice';
import DataTable from '../../components/common/DataTable';
import RoomFormDialog from '../../components/room/RoomFormDialog';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import toast from 'react-hot-toast';
import {
  PageHeader,
  StatsCard,
  CollapsibleSection,
  SearchFilters,
  DataTableSection
} from './common';

const RoomsManagement = () => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const { items: rooms, loading, error } = useSelector((state) => state.rooms);
  const { items: properties } = useSelector((state) => state.properties);

  // Local state for data management
  const [roomList, setRoomList] = useState([]);
  const [propertyList, setPropertyList] = useState([]);
  const [open, setOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [deleteDialog, setDeleteDialog] = useState({ open: false, room: null });

  useEffect(() => {
    dispatch(fetchRooms());
    dispatch(fetchProperties());
  }, [dispatch]);

  // Update local state when Redux state changes
  useEffect(() => {
    if (rooms?.data) {
      setRoomList(rooms.data);
    }
  }, [rooms]);

  useEffect(() => {
    if (properties?.data) {
      setPropertyList(properties.data);
    }
  }, [properties]);

  // Calculate room statistics
  const totalRooms = roomList.length;
  const availableRooms = roomList.filter(room => room.availability_status).length;
  const occupiedRooms = roomList.filter(room => !room.availability_status).length;

  const getPropertyName = (propertyId) => {
    const property = propertyList?.find(p => p._id === propertyId);
    return property?.property_name || 'Unknown Property';
  };

  const handleOpen = useCallback((room = null) => {
    setEditingRoom(room);
    setOpen(true);
  }, []);

  const handleClose = useCallback(() => {
    setOpen(false);
    setEditingRoom(null);
  }, []);

  const handleDelete = useCallback((room) => {
    setDeleteDialog({ open: true, room });
  }, []);


  const handleConfirmDelete = async () => {
    const { room } = deleteDialog;
    try {
      await dispatch(deleteRoom(room._id)).unwrap();
      toast.success('Room deleted successfully');
      setDeleteDialog({ open: false, room: null });
      // Refresh the data after deletion
      dispatch(fetchRooms());
    } catch (error) {
      toast.error(typeof error === 'string' ? error : 'Failed to delete room');
    }
  };

  const handleCloseDeleteDialog = () => {
    setDeleteDialog({ open: false, room: null });
  };

  const getRoomTypeColor = (type) => {
    const colors = {
      STANDARD: 'default',
      DELUXE: 'primary',
      SUITE: 'secondary',
      RESIDENTIAL_SUITE: 'info',
      EXECUTIVE: 'warning',
      PRESIDENTIAL: 'error',
    };
    return colors[type] || 'default';
  };

  const filteredRooms = Array.isArray(roomList)
    ? roomList.filter(room => {
      const matchesSearch = room.room_no?.toString().includes(searchTerm) ||
        getPropertyName(room.property)?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        room.room_type?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'ALL' ||
        (statusFilter === 'AVAILABLE' && room.availability_status) ||
        (statusFilter === 'OCCUPIED' && !room.availability_status);
      return matchesSearch && matchesStatus;
    })
    : [];

  const columns = [
    {
      accessorKey: 'room_no',
      header: 'Room #',
      size: 100,
      Cell: ({ cell }) => (
        <Typography variant="body2" fontFamily="monospace" fontWeight={600} color="primary">
          {cell.getValue()}
        </Typography>
      ),
    },
    {
      accessorKey: 'property',
      header: 'Property',
      size: 200,
      Cell: ({ cell }) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Business sx={{ fontSize: 16, color: 'primary.main' }} />
          <Typography variant="body2" fontWeight={500}>
            {cell.getValue().property_name}
          </Typography>
        </Box>
      ),
    },
    {
      accessorKey: 'room_type',
      header: 'Type',
      size: 140,
      Cell: ({ cell }) => (
        <Chip
          label={cell.getValue()}
          size="small"
          color={getRoomTypeColor(cell.getValue())}
          variant="outlined"
          sx={{ fontWeight: 600, fontSize: '0.75rem' }}
        />
      ),
    },
    {
      accessorKey: 'capacity',
      header: 'Capacity',
      size: 100,
      Cell: ({ cell }) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <KingBed sx={{ fontSize: 16, color: 'text.secondary' }} />
          <Typography variant="body2" fontWeight={500}>
            {cell.getValue()} {cell.getValue() === 1 ? 'Person' : 'People'}
          </Typography>
        </Box>
      ),
    },
    {
      accessorKey: 'base_rate',
      header: 'Base Rate',
      size: 140,
      Cell: ({ cell }) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography variant="body2" fontWeight={600} color="success.main">
            LKR {cell.getValue()?.toLocaleString() || 0}
          </Typography>
        </Box>
      ),
    },
    {
      accessorKey: 'availability_status',
      header: 'Status',
      size: 120,
      Cell: ({ cell }) => (
        <Chip
          icon={cell.getValue() ? <CheckCircle /> : <Cancel />}
          label={cell.getValue() ? 'Available' : 'Occupied'}
          color={cell.getValue() ? 'success' : 'error'}
          size="small"
          sx={{
            fontWeight: 600,
            fontSize: '0.75rem',
            minWidth: 100
          }}
        />
      ),
    },
    {
      accessorKey: 'actions',
      header: 'Actions',
      size: 140,
      Cell: ({ cell }) => (
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Tooltip title="Edit Room">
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
          <Tooltip title="Delete Room">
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
        title="Rooms Management"
        subtitle="Manage and monitor all hotel rooms"
        onClick={handleOpen}
        text="Add Room"
        ariaLabel="Add new room"
        icon={<MeetingRoom />}
      />

      {/* Stats Section */}
      <CollapsibleSection
        title="Room Statistics"
        variant="primary"
        defaultExpanded={true}
      >
        <Grid container spacing={2}>
          <Grid item xs={6} sm={3}>
            <StatsCard
              title="Total Rooms"
              value={totalRooms}
              icon={Hotel}
              color="primary"
            />
          </Grid>
          <Grid item xs={6} sm={3}>
            <StatsCard
              title="Available"
              value={availableRooms}
              icon={CheckCircle}
              color="success"
            />
          </Grid>
          <Grid item xs={6} sm={3}>
            <StatsCard
              title="Occupied"
              value={occupiedRooms}
              icon={Cancel}
              color="error"
            />
          </Grid>
          <Grid item xs={6} sm={3}>
            <StatsCard
              title="Occupancy Rate"
              value={`${totalRooms > 0 ? Math.round((occupiedRooms / totalRooms) * 100) : 0}%`}
              icon={MeetingRoom}
              color="warning"
            />
          </Grid>
        </Grid>
      </CollapsibleSection>

      {/* Filters Section */}
      <CollapsibleSection
        title={`Search & Filters (${filteredRooms.length} results)`}
        variant="secondary"
        defaultExpanded={true}
      >
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              size="small"
              placeholder="Search by room number, property, or type..."
              value={searchTerm}
              sx={{ minWidth: '60vw' }}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search sx={{ color: 'text.secondary', fontSize: 18 }} />
                  </InputAdornment>
                ),
              }}
              aria-label="Search rooms"
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <FormControl fullWidth size="small">
              <InputLabel>Status Filter</InputLabel>
              <Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                label="Status Filter"
                aria-label="Filter by room availability status"
              >
                <MenuItem value="ALL">All Statuses</MenuItem>
                <MenuItem value="AVAILABLE">Available</MenuItem>
                <MenuItem value="OCCUPIED">Occupied</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={2}>
            <Button
              fullWidth
              variant="text"
              startIcon={<Refresh />}
              onClick={() => dispatch(fetchRooms())}
              size="small"
              aria-label="Refresh rooms data"
            >
              Refresh
            </Button>
          </Grid>
        </Grid>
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
          {typeof error === 'string' ? error : 'An error occurred while loading rooms'}
        </Alert>
      )}

      {/* Table Section */}
      <CollapsibleSection
        title={`Rooms Data (${filteredRooms.length})`}
        variant="info"
        defaultExpanded={true}
      >
        <DataTableSection
          data={filteredRooms}
          columns={columns}
          isLoading={loading}
          error={error}
          emptyMessage="No rooms found matching your criteria"
          enableVirtualization={filteredRooms.length > 100}
          virtualHeight={500}
        />
      </CollapsibleSection>

      {/* Room Form Dialog */}
      <RoomFormDialog
        open={open}
        onClose={handleClose}
        editingRoom={editingRoom}
        onSuccess={() => dispatch(fetchRooms())}
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmationDialog
        open={deleteDialog.open}
        onClose={handleCloseDeleteDialog}
        onConfirm={handleConfirmDelete}
        title="Delete Room"
        message={`Are you sure you want to delete room "${deleteDialog.room?.room_no}"? This action cannot be undone.`}
        confirmText="Delete Room"
        confirmColor="error"
        icon={<Delete />}
      />
    </Box>
  );
};

export default RoomsManagement;
