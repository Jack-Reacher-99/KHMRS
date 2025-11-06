import { useEffect, useState } from 'react';
import { Grid, Typography, Box, Button, Chip, Dialog, DialogTitle, DialogContent, DialogActions, Tabs, Tab, Card, CardContent, IconButton, Collapse, TextField, InputAdornment, useTheme, alpha, MenuItem } from '@mui/material';
import {
  People,
  MeetingRoom,
  Event,
  AttachMoney,
  TrendingUp,
  Assessment,
  Download,
  Close,
  ExpandMore,
  ExpandLess,
  Search,
  FilterList,
  Refresh,
  Add,
  Edit,
  Delete,
  Visibility,
  Notifications,
  Settings
} from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import StatCard from '../../components/common/StatCard';
import ChartCard from '../../components/common/ChartCard';
import DataTable from '../../components/common/DataTable';
import { fetchReservations } from '../../store/slices/reservationSlice';
import { fetchRooms } from '../../store/slices/roomSlice';
import { fetchCustomers } from '../../store/slices/customerSlice';
import { fetchProperties } from '../../store/slices/propertySlice';
import { fetchTravelCompanies } from '../../store/slices/travelCompanySlice';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const AdminDashboard = () => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const { items: reservations } = useSelector((state) => state.reservations);
  const { items: rooms } = useSelector((state) => state.rooms);
  const { items: customers } = useSelector((state) => state.customers);
  const { items: properties } = useSelector((state) => state.properties);
  const { items: travelCompanies } = useSelector((state) => state.travelCompanies);

  // Local state for data management
  const [reservationList, setReservationList] = useState([]);
  const [roomList, setRoomList] = useState([]);
  const [customerList, setCustomerList] = useState([]);
  const [propertyList, setPropertyList] = useState([]);
  const [travelCompanyList, setTravelCompanyList] = useState([]);
  const [showReports, setShowReports] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [expandedSections, setExpandedSections] = useState({
    stats: true,
    charts: true,
    reservations: true
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  useEffect(() => {
    dispatch(fetchReservations());
    dispatch(fetchRooms());
    dispatch(fetchCustomers());
    dispatch(fetchProperties());
    dispatch(fetchTravelCompanies());
  }, [dispatch]);

  // Update local state when Redux state changes
  useEffect(() => {
    if (reservations?.data) {
      setReservationList(reservations.data);
    }
  }, [reservations]);

  useEffect(() => {
    if (rooms?.data) {
      setRoomList(rooms.data);
    }
  }, [rooms]);

  useEffect(() => {
    if (customers?.data) {
      setCustomerList(customers.data);
    }
  }, [customers]);

  useEffect(() => {
    if (properties?.data) {
      setPropertyList(properties.data);
    }
  }, [properties]);

  useEffect(() => {
    if (travelCompanies?.data) {
      setTravelCompanyList(travelCompanies.data);
    }
  }, [travelCompanies]);

  // Mock data for charts
  const revenueData = [
    { month: 'Jan', revenue: 45000 },
    { month: 'Feb', revenue: 52000 },
    { month: 'Mar', revenue: 48000 },
    { month: 'Apr', revenue: 61000 },
    { month: 'May', revenue: 55000 },
    { month: 'Jun', revenue: 67000 },
  ];

  const occupancyData = [
    { name: 'Single', value: 45 },
    { name: 'Double', value: 30 },
    { name: 'Suite', value: 15 },
    { name: 'Deluxe', value: 10 },
  ];

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

  // Get status color for chip
  const getStatusColor = (status) => {
    const colors = {
      PENDING: 'warning',
      CONFIRMED: 'info',
      GUARANTEED: 'success',
      CHECKED_IN: 'primary',
      CHECKED_OUT: 'default',
      CANCELLED: 'error',
    };
    return colors[status] || 'default';
  };

  // Toggle section expansion
  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  // Filter reservations based on search and status
  const filteredReservations = reservationList.filter(reservation => {
    const matchesSearch = searchTerm === '' ||
      reservation.confirmation_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      reservation.customer?.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      reservation.customer?.last_name?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'ALL' || reservation.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Format date for display
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  };

  // Recent reservations columns mapped to the new data structure
  const columns = [
    { 
      accessorKey: 'confirmation_number', 
      header: 'Confirmation #', 
      size: 140,
      Cell: ({ cell }) => (
        <Typography variant="body2" fontWeight="600">
          {cell.getValue()}
        </Typography>
      )
    },
    { 
      accessorKey: 'customer.first_name', 
      header: 'Customer', 
      size: 150,
      Cell: ({ row }) => (
        <Box>
          <Typography variant="body2" fontWeight="500">
            {row.original.customer?.first_name} {row.original.customer?.last_name}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {row.original.customer?.email}
          </Typography>
        </Box>
      )
    },
    { 
      accessorKey: 'rooms', 
      header: 'Rooms', 
      size: 100,
      Cell: ({ cell }) => (
        <Typography variant="body2">
          {cell.getValue()?.length || 1} Room{cell.getValue()?.length !== 1 ? 's' : ''}
        </Typography>
      )
    },
    { 
      accessorKey: 'check_in_date', 
      header: 'Check-in', 
      size: 100,
      Cell: ({ cell }) => (
        <Typography variant="body2">
          {formatDate(cell.getValue())}
        </Typography>
      )
    },
    { 
      accessorKey: 'check_out_date', 
      header: 'Check-out', 
      size: 100,
      Cell: ({ cell }) => (
        <Typography variant="body2">
          {formatDate(cell.getValue())}
        </Typography>
      )
    },
    { 
      accessorKey: 'status', 
      header: 'Status', 
      size: 130,
      Cell: ({ cell }) => (
        <Chip 
          label={cell.getValue()}
          color={getStatusColor(cell.getValue())}
          size="small"
          sx={{ 
            fontWeight: 600,
            fontSize: '0.75rem',
            minWidth: 80
          }}
        />
      )
    },
    { 
      accessorKey: 'total_amount', 
      header: 'Amount', 
      size: 120,
      Cell: ({ cell }) => (
        <Typography variant="body2" fontWeight="600" color="primary">
          LKR {cell.getValue()?.toLocaleString()}
        </Typography>
      )
    },
    { 
      accessorKey: 'guests', 
      header: 'Guests', 
      size: 80,
      Cell: ({ cell }) => (
        <Typography variant="body2" textAlign="center">
          {cell.getValue()}
        </Typography>
      )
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
      {/* Compact Header with Quick Actions */}
      <Box
        sx={{
          mb: { xs: 2, md: 3 },
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          justifyContent: 'space-between',
          alignItems: { xs: 'stretch', sm: 'center' },
          gap: 1.5,
        }}
      >
        <Typography
          variant="h5"
          fontWeight={600}
          sx={{
            fontSize: { xs: '1.25rem', sm: '1.5rem' },
          }}
        >
          Admin Dashboard
        </Typography>
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          <Button
            variant="outlined"
            startIcon={<Refresh />}
            onClick={() => {
              dispatch(fetchReservations());
              dispatch(fetchRooms());
              dispatch(fetchCustomers());
              dispatch(fetchProperties());
              dispatch(fetchTravelCompanies());
            }}
            size="small"
            sx={{ minWidth: { xs: '100%', sm: 'auto' } }}
          >
            Refresh
          </Button>
          <Button
            variant="contained"
            startIcon={<Assessment />}
            onClick={() => setShowReports(true)}
            size="small"
            sx={{
              minWidth: { xs: '100%', sm: 'auto' },
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              '&:hover': {
                background: 'linear-gradient(135deg, #5a6fd8 0%, #6a4190 100%)',
              }
            }}
          >
            Reports
          </Button>
        </Box>
      </Box>

      {/* Collapsible Stats Section */}
      <Card
        sx={{
          mb: 3,
          width: '100%',
          background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.08)} 0%, ${alpha(theme.palette.primary.main, 0.04)} 100%)`,
          backdropFilter: 'blur(10px)',
          border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
          borderRadius: 2,
        }}
      >
        <CardContent sx={{ p: 2,width:'100%' }}>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              width: '100%',
              mb: expandedSections.stats ? 2 : 0,
              cursor: 'pointer'
            }}
            onClick={() => toggleSection('stats')}
            role="button"
            tabIndex={0}
            aria-expanded={expandedSections.stats}
            aria-controls="stats-section"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggleSection('stats');
              }
            }}
          >
            <Typography variant="h6" fontWeight={600} sx={{ fontSize: '1.125rem' }}>
              Key Metrics
            </Typography>
            <IconButton size="small" aria-label={expandedSections.stats ? "Collapse metrics section" : "Expand metrics section"}>
              {expandedSections.stats ? <ExpandLess /> : <ExpandMore />}
            </IconButton>
          </Box>
          <Collapse in={expandedSections.stats} id="stats-section" sx={{width:'100%'}}>
            <Grid container spacing={2} sx={{width:'100%'}}>
              <Grid item xs={6} sm={4} sx={{width:'20%'}}>
                <StatCard
                  title="Reservations"
                  value={reservations?.data?.length || 0}
                  icon={Event}
                  color="primary"
                  compact
                />
              </Grid>
              <Grid item xs={6} sm={3} sx={{width:'20%'}}>
                <StatCard
                  title="Rooms"
                  value={rooms?.data?.length || 0}
                  icon={MeetingRoom}
                  color="success"
                  compact
                />
              </Grid>
              <Grid item xs={6} sm={3} sx={{width:'20%'}}>
                <StatCard
                  title="Customers"
                  value={customers?.data?.length || 0}
                  icon={People}
                  color="info"
                  compact
                />
              </Grid>
              <Grid item xs={6} sm={3} sx={{width:'20%'}}>
                <StatCard
                  title="Revenue"
                  value="67k"
                  icon={AttachMoney}
                  color="warning"
                  suffix=" LKR"
                  compact
                />
              </Grid>
            </Grid>
          </Collapse>
        </CardContent>
      </Card>

      {/* Collapsible Charts Section */}
      <Card
        sx={{
          mb: 3,
          background: `linear-gradient(135deg, ${alpha(theme.palette.secondary.main, 0.08)} 0%, ${alpha(theme.palette.secondary.main, 0.04)} 100%)`,
          backdropFilter: 'blur(10px)',
          border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
          borderRadius: 2,
        }}
      >
        <CardContent sx={{ p: 2 }}>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              mb: expandedSections.charts ? 2 : 0,
              cursor: 'pointer'
            }}
            onClick={() => toggleSection('charts')}
            role="button"
            tabIndex={0}
            aria-expanded={expandedSections.charts}
            aria-controls="charts-section"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggleSection('charts');
              }
            }}
          >
            <Typography variant="h6" fontWeight={600} sx={{ fontSize: '1.125rem' }}>
              Analytics Overview
            </Typography>
            <IconButton size="small" aria-label={expandedSections.charts ? "Collapse analytics section" : "Expand analytics section"}>
              {expandedSections.charts ? <ExpandLess /> : <ExpandMore />}
            </IconButton>
          </Box>
          <Collapse in={expandedSections.charts} id="charts-section">
            <Grid container spacing={2}>
              <Grid item xs={12} md={8}>
                <ChartCard
                  title="Revenue Overview"
                  height={280}
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={revenueData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis
                        dataKey="month"
                        fontSize={11}
                        tick={{ fontSize: 11 }}
                      />
                      <YAxis
                        fontSize={11}
                        tick={{ fontSize: 11 }}
                      />
                      <Tooltip
                        contentStyle={{
                          fontSize: '11px',
                          borderRadius: '6px',
                        }}
                      />
                      <Legend
                        wrapperStyle={{ fontSize: '11px' }}
                      />
                      <Line
                        type="monotone"
                        dataKey="revenue"
                        stroke="#8884d8"
                        strokeWidth={2}
                        dot={{ r: 3 }}
                        activeDot={{ r: 5 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </ChartCard>
              </Grid>
              <Grid item xs={12} md={4}>
                <ChartCard
                  title="Room Occupancy"
                  height={280}
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={occupancyData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={70}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {occupancyData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          fontSize: '11px',
                          borderRadius: '6px',
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </ChartCard>
              </Grid>
            </Grid>
          </Collapse>
        </CardContent>
      </Card>

      {/* Collapsible Reservations Section with Filters */}
      <Card
        sx={{
          mb: 3,
          background: `linear-gradient(135deg, ${alpha(theme.palette.info.main, 0.08)} 0%, ${alpha(theme.palette.info.main, 0.04)} 100%)`,
          backdropFilter: 'blur(10px)',
          border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
          borderRadius: 2,
        }}
      >
        <CardContent sx={{ p: 2 }}>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              mb: expandedSections.reservations ? 2 : 0,
              cursor: 'pointer'
            }}
            onClick={() => toggleSection('reservations')}
            role="button"
            tabIndex={0}
            aria-expanded={expandedSections.reservations}
            aria-controls="reservations-section"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggleSection('reservations');
              }
            }}
          >
            <Typography variant="h6" fontWeight={600} sx={{ fontSize: '1.125rem' }}>
              Recent Reservations ({filteredReservations.length})
            </Typography>
            <IconButton size="small" aria-label={expandedSections.reservations ? "Collapse reservations section" : "Expand reservations section"}>
              {expandedSections.reservations ? <ExpandLess /> : <ExpandMore />}
            </IconButton>
          </Box>
          <Collapse in={expandedSections.reservations} id="reservations-section">
            {/* Quick Filters */}
            <Box sx={{ mb: 2, display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
              <TextField
                size="small"
                placeholder="Search reservations..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: <InputAdornment position="start"><Search sx={{ fontSize: 18 }} /></InputAdornment>,
                }}
                sx={{ minWidth: 200 }}
                aria-label="Search reservations by confirmation number, customer name, or email"
              />
              <TextField
                select
                size="small"
                label="Status Filter"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                sx={{ minWidth: 150 }}
                aria-label="Filter reservations by status"
              >
                <MenuItem value="ALL">All Status</MenuItem>
                <MenuItem value="PENDING">Pending</MenuItem>
                <MenuItem value="CONFIRMED">Confirmed</MenuItem>
                <MenuItem value="CHECKED_IN">Checked In</MenuItem>
                <MenuItem value="CHECKED_OUT">Checked Out</MenuItem>
                <MenuItem value="CANCELLED">Cancelled</MenuItem>
              </TextField>
              <Button
                size="small"
                startIcon={<Visibility />}
                variant="outlined"
                onClick={() => setShowReports(true)}
                aria-label="View all reservations in detailed report"
              >
                View All
              </Button>
            </Box>

            <Box sx={{
              borderRadius: 2,
              overflow: 'hidden',
              backgroundColor: 'background.paper',
              '& .MuiTableContainer-root': {
                maxHeight: 400,
                overflowY: 'auto',
                '&::-webkit-scrollbar': {
                  width: '6px',
                },
                '&::-webkit-scrollbar-track': {
                  backgroundColor: alpha(theme.palette.divider, 0.1),
                  borderRadius: '3px',
                },
                '&::-webkit-scrollbar-thumb': {
                  backgroundColor: alpha(theme.palette.primary.main, 0.3),
                  borderRadius: '3px',
                  '&:hover': {
                    backgroundColor: alpha(theme.palette.primary.main, 0.5),
                  },
                },
              }
            }}>
              <DataTable
                data={filteredReservations.slice(0, 8)} // Show more in compact view
                columns={columns}
                enableColumnFilters={false}
                enablePagination={false}
                enableSorting={true}
                muiTableContainerProps={{
                  sx: {
                    maxHeight: 400,
                  }
                }}
                muiTableHeadCellProps={{
                  sx: { fontSize: '0.875rem', py: 1, fontWeight: 600 }
                }}
                muiTableBodyCellProps={{
                  sx: { fontSize: '0.875rem', py: 1 }
                }}
              />
            </Box>
          </Collapse>
        </CardContent>
      </Card>

      {/* Reports Modal */}
      <Dialog
        open={showReports}
        onClose={() => setShowReports(false)}
        maxWidth="xl"
        fullWidth
        aria-labelledby="reports-dialog-title"
        aria-describedby="reports-dialog-description"
        sx={{
          '& .MuiDialog-paper': {
            height: '90vh',
            maxHeight: '90vh',
            background: `linear-gradient(135deg, ${alpha(theme.palette.background.paper, 0.95)} 0%, ${alpha(theme.palette.background.paper, 0.9)} 100%)`,
            backdropFilter: 'blur(20px)',
            border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
          }
        }}
      >
        <DialogTitle
          id="reports-dialog-title"
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            pb: 1,
            background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.08)} 0%, ${alpha(theme.palette.primary.main, 0.04)} 100%)`,
            borderBottom: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
          }}
        >
          <Typography variant="h5" fontWeight={600}>
            Comprehensive Reports
          </Typography>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              variant="outlined"
              startIcon={<Download />}
              onClick={() => exportToPDF(reservationList, roomList, customerList, propertyList, travelCompanyList)}
              size="small"
              aria-label="Export comprehensive report as PDF"
            >
              Export PDF
            </Button>
            <Button
              onClick={() => setShowReports(false)}
              startIcon={<Close />}
              size="small"
              aria-label="Close reports dialog"
            >
              Close
            </Button>
          </Box>
        </DialogTitle>

        <DialogContent sx={{ p: 0 }} id="reports-dialog-description">
          <Tabs
            value={activeTab}
            onChange={(e, newValue) => setActiveTab(newValue)}
            variant="scrollable"
            scrollButtons="auto"
            aria-label="Report sections"
            sx={{
              borderBottom: 1,
              borderColor: 'divider',
              bgcolor: 'background.paper',
              px: 3,
              pt: 1,
              '& .MuiTab-root': {
                minHeight: 48,
                fontSize: '0.875rem',
                fontWeight: 500,
                textTransform: 'none',
                minWidth: 120,
                '&.Mui-selected': {
                  background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.1)} 0%, ${alpha(theme.palette.primary.main, 0.05)} 100%)`,
                }
              }
            }}
          >
            <Tab label="Overview" aria-controls="overview-panel" />
            <Tab label="Reservations" aria-controls="reservations-panel" />
            <Tab label="Rooms" aria-controls="rooms-panel" />
            <Tab label="Customers" aria-controls="customers-panel" />
            <Tab label="Properties" aria-controls="properties-panel" />
            <Tab label="Travel Companies" aria-controls="travel-companies-panel" />
          </Tabs>

          <Box sx={{ p: 3 }}>
            <Box
              role="tabpanel"
              id={`${['overview', 'reservations', 'rooms', 'customers', 'properties', 'travel-companies'][activeTab]}-panel`}
              aria-labelledby={`tab-${activeTab}`}
            >
              {activeTab === 0 && renderOverviewTab(reservationList, roomList, customerList, propertyList, travelCompanyList)}
              {activeTab === 1 && renderReservationsTab(reservationList)}
              {activeTab === 2 && renderRoomsTab(roomList)}
              {activeTab === 3 && renderCustomersTab(customerList)}
              {activeTab === 4 && renderPropertiesTab(propertyList)}
              {activeTab === 5 && renderTravelCompaniesTab(travelCompanyList)}
            </Box>
          </Box>
        </DialogContent>
      </Dialog>
    </Box>
  );
};

// PDF Export Function
const exportToPDF = (reservationList, roomList, customerList, propertyList, travelCompanyList) => {
  const doc = new jsPDF();

  // Add title
  doc.setFontSize(20);
  doc.text('Hotel Management System - Comprehensive Report', 20, 30);

  // Add date
  doc.setFontSize(12);
  doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 20, 45);

  // Add summary statistics
  doc.setFontSize(14);
  doc.text('Summary Statistics:', 20, 65);

  const summaryData = [
    ['Total Reservations', reservationList.length.toString()],
    ['Total Rooms', roomList.length.toString()],
    ['Total Customers', customerList.length.toString()],
    ['Total Properties', propertyList.length.toString()],
    ['Total Travel Companies', travelCompanyList.length.toString()],
    ['Total Revenue', 'LKR 67,000'],
  ];

  autoTable(doc, {
    startY: 75,
    head: [['Metric', 'Value']],
    body: summaryData,
    theme: 'grid',
    styles: { fontSize: 10 },
    headStyles: { fillColor: [102, 126, 234] },
  });

  // Add page break and reservations table
  doc.addPage();
  doc.setFontSize(16);
  doc.text('Reservations Details', 20, 30);

  const reservationTableData = reservationList.map(reservation => [
    reservation.confirmation_number,
    `${reservation.customer?.first_name} ${reservation.customer?.last_name}`,
    reservation.status,
    `LKR ${reservation.total_amount?.toLocaleString()}`,
  ]);

  autoTable(doc, {
    startY: 40,
    head: [['Confirmation #', 'Customer', 'Status', 'Amount']],
    body: reservationTableData,
    theme: 'striped',
    styles: { fontSize: 8 },
    headStyles: { fillColor: [102, 126, 234] },
  });

  // Save the PDF
  doc.save('hotel-management-report.pdf');
};

// Tab Components (defined inside component to access state)
const renderOverviewTab = (reservationList, roomList, customerList, propertyList, travelCompanyList) => (
  <Box>
    <Typography variant="h6" gutterBottom>System Overview</Typography>
    <Grid container spacing={3}>
      <Grid item xs={12} md={6}>
        <ChartCard title="Monthly Revenue" height={300}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={[
              { month: 'Jan', revenue: 45000 },
              { month: 'Feb', revenue: 52000 },
              { month: 'Mar', revenue: 48000 },
              { month: 'Apr', revenue: 61000 },
              { month: 'May', revenue: 55000 },
              { month: 'Jun', revenue: 67000 },
            ]}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="revenue" fill="#8884d8" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </Grid>
      <Grid item xs={12} md={6}>
        <ChartCard title="Occupancy Distribution" height={300}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={[
                  { name: 'Occupied', value: 65 },
                  { name: 'Available', value: 35 },
                ]}
                cx="50%"
                cy="50%"
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              >
                <Cell fill="#8884d8" />
                <Cell fill="#82ca9d" />
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </Grid>
    </Grid>

    {/* Summary Cards */}
    <Grid container spacing={2} sx={{ mt: 2 }}>
      <Grid item xs={6} sm={3}>
        <Box sx={{ p: 2, bgcolor: 'background.paper', borderRadius: 2, textAlign: 'center' }}>
          <Typography variant="h4" color="primary">{reservationList.length}</Typography>
          <Typography variant="body2" color="text.secondary">Reservations</Typography>
        </Box>
      </Grid>
      <Grid item xs={6} sm={3}>
        <Box sx={{ p: 2, bgcolor: 'background.paper', borderRadius: 2, textAlign: 'center' }}>
          <Typography variant="h4" color="success.main">{roomList.length}</Typography>
          <Typography variant="body2" color="text.secondary">Rooms</Typography>
        </Box>
      </Grid>
      <Grid item xs={6} sm={3}>
        <Box sx={{ p: 2, bgcolor: 'background.paper', borderRadius: 2, textAlign: 'center' }}>
          <Typography variant="h4" color="info.main">{customerList.length}</Typography>
          <Typography variant="body2" color="text.secondary">Customers</Typography>
        </Box>
      </Grid>
      <Grid item xs={6} sm={3}>
        <Box sx={{ p: 2, bgcolor: 'background.paper', borderRadius: 2, textAlign: 'center' }}>
          <Typography variant="h4" color="warning.main">{travelCompanyList.length}</Typography>
          <Typography variant="body2" color="text.secondary">Travel Companies</Typography>
        </Box>
      </Grid>
    </Grid>
  </Box>
);

const renderReservationsTab = (reservationList) => (
  <Box>
    <Typography variant="h6" gutterBottom>Reservations Report</Typography>
    <DataTable
      data={reservationList}
      columns={[
        { accessorKey: 'confirmation_number', header: 'Confirmation #', size: 140 },
        { accessorKey: 'customer.first_name', header: 'Customer', size: 150 },
        { accessorKey: 'status', header: 'Status', size: 120 },
        { accessorKey: 'total_amount', header: 'Amount', size: 120 },
      ]}
      enablePagination={true}
      enableSorting={true}
    />
  </Box>
);

const renderRoomsTab = (roomList) => (
  <Box>
    <Typography variant="h6" gutterBottom>Rooms Report</Typography>
    <DataTable
      data={roomList}
      columns={[
        { accessorKey: 'room_no', header: 'Room Number', size: 120 },
        { accessorKey: 'room_type', header: 'Type', size: 120 },
        { accessorKey: 'base_rate', header: 'Rate', size: 100 },
        { accessorKey: 'availability_status', header: 'Status', size: 100 },
      ]}
      enablePagination={true}
      enableSorting={true}
    />
  </Box>
);

const renderCustomersTab = (customerList) => (
  <Box>
    <Typography variant="h6" gutterBottom>Customers Report</Typography>
    <DataTable
      data={customerList}
      columns={[
        { accessorKey: 'first_name', header: 'First Name', size: 120 },
        { accessorKey: 'last_name', header: 'Last Name', size: 120 },
        { accessorKey: 'email', header: 'Email', size: 150 },
        { accessorKey: 'contact_no', header: 'Contact', size: 120 },
      ]}
      enablePagination={true}
      enableSorting={true}
    />
  </Box>
);

const renderPropertiesTab = (propertyList) => (
  <Box>
    <Typography variant="h6" gutterBottom>Properties Report</Typography>
    <DataTable
      data={propertyList}
      columns={[
        { accessorKey: 'property_name', header: 'Property Name', size: 200 },
        { accessorKey: 'location', header: 'Location', size: 150 },
        { accessorKey: 'contact_no', header: 'Contact', size: 120 },
      ]}
      enablePagination={true}
      enableSorting={true}
    />
  </Box>
);

const renderTravelCompaniesTab = (travelCompanyList) => (
  <Box>
    <Typography variant="h6" gutterBottom>Travel Companies Report</Typography>
    <DataTable
      data={travelCompanyList}
      columns={[
        { accessorKey: 'name', header: 'Company Name', size: 200 },
        { accessorKey: 'contact_person', header: 'Contact Person', size: 150 },
        { accessorKey: 'email', header: 'Email', size: 150 },
        { accessorKey: 'discount_percentage', header: 'Discount %', size: 120 },
      ]}
      enablePagination={true}
      enableSorting={true}
    />
  </Box>
);

export default AdminDashboard;