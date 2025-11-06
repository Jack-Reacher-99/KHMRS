import { useEffect, useState } from 'react';
import {
  Typography,
  Paper,
  Box,
  Grid,
  Card,
  CardContent,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  CircularProgress,
  Tabs,
  Tab,
} from '@mui/material';
import {
  AttachMoney,
  TrendingUp,
  Assessment,
  Download,
  DateRange,
  BarChart as BarChartIcon,
  PieChart as PieChartIcon,
  ShowChart as LineChartIcon,
} from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { useDispatch, useSelector } from 'react-redux';
import { fetchReservations } from '../../store/slices/reservationSlice';
import { fetchRooms } from '../../store/slices/roomSlice';
import { reportService } from '../../services/reportService';
import ChartCard from '../../components/common/ChartCard';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import jsPDF from 'jspdf';
import toast from 'react-hot-toast';
import {
  PageHeader,
  CollapsibleSection,
} from '../admin/common';

const ManagerRevenue = () => {
  const dispatch = useDispatch();
  const { items: reservations } = useSelector((state) => state.reservations);
  const { items: rooms } = useSelector((state) => state.rooms);
  const [activeTab, setActiveTab] = useState(0);
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState(null);
  const [dateRange, setDateRange] = useState({
    startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
    endDate: new Date(),
  });

  useEffect(() => {
    dispatch(fetchReservations());
    dispatch(fetchRooms());
  }, [dispatch]);

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const generateReport = async (reportType) => {
    setLoading(true);
    try {
      // Validate date range
      if (!dateRange.startDate || !dateRange.endDate) {
        toast.error('Please select both start and end dates');
        return;
      }

      const params = {
        start_date: dateRange.startDate.toISOString().split('T')[0],
        end_date: dateRange.endDate.toISOString().split('T')[0],
      };

      let data;
      switch (reportType) {
        case 'revenue':
          data = await reportService.getRevenueReport(params);
          break;
        case 'occupancy':
          data = await reportService.getOccupancyReport(params);
          break;
        case 'night-audit':
          data = await reportService.getNightAudit(params);
          break;
        default:
          throw new Error('Invalid report type');
      }

      setReportData({ type: reportType, data });
      toast.success('Revenue report generated successfully');
    } catch (error) {
      console.error('Error generating report:', error);
      const errorMessage = error?.message || 'Failed to generate revenue report';
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const exportReport = async () => {
    if (!reportData) {
      toast.error('No report data available to export');
      return;
    }

    try {
      toast.loading('Generating PDF report...', { id: 'pdf-export' });

      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 20;
      let yPosition = margin;

      // Add header
      pdf.setFontSize(20);
      pdf.setTextColor(74, 20, 140); // Royal purple
      pdf.text('Kingz Hotel', margin, yPosition);
      yPosition += 15;

      pdf.setFontSize(16);
      pdf.setTextColor(233, 30, 99); // Lotus pink
      pdf.text(`${reportData.type.charAt(0).toUpperCase() + reportData.type.slice(1)} Report`, margin, yPosition);
      yPosition += 10;

      pdf.setFontSize(12);
      pdf.setTextColor(0, 0, 0);
      pdf.text(`Generated on: ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`, margin, yPosition);
      yPosition += 10;
      pdf.text(`Period: ${dateRange.startDate.toLocaleDateString()} - ${dateRange.endDate.toLocaleDateString()}`, margin, yPosition);
      yPosition += 20;

      // Add summary statistics
      pdf.setFontSize(14);
      pdf.setTextColor(74, 20, 140);
      pdf.text('Summary Statistics', margin, yPosition);
      yPosition += 10;

      pdf.setFontSize(11);
      pdf.setTextColor(0, 0, 0);
      const stats = [
        `Total Revenue: LKR ${totalRevenue.toLocaleString()}`,
        `Average Daily Rate: LKR 4,200`,
        `Occupancy Rate: ${occupancyRate}%`,
        `Revenue per Room: LKR 8,400`
      ];

      stats.forEach(stat => {
        pdf.text(stat, margin, yPosition);
        yPosition += 8;
      });

      yPosition += 10;

      // Add report data
      pdf.setFontSize(14);
      pdf.setTextColor(74, 20, 140);
      pdf.text('Report Details', margin, yPosition);
      yPosition += 10;

      pdf.setFontSize(10);
      pdf.setTextColor(0, 0, 0);

      const dataStr = JSON.stringify(reportData.data, null, 2);
      const lines = pdf.splitTextToSize(dataStr, pageWidth - 2 * margin);

      lines.forEach(line => {
        if (yPosition > pageHeight - margin) {
          pdf.addPage();
          yPosition = margin;
        }
        pdf.text(line, margin, yPosition);
        yPosition += 5;
      });

      // Add footer
      const totalPages = pdf.internal.getNumberOfPages();
      for (let i = 1; i <= totalPages; i++) {
        pdf.setPage(i);
        pdf.setFontSize(8);
        pdf.setTextColor(128, 128, 128);
        pdf.text(`Page ${i} of ${totalPages}`, pageWidth - margin, pageHeight - 10, { align: 'right' });
        pdf.text('Kingz Hotel Management System', margin, pageHeight - 10);
      }

      // Save the PDF
      const fileName = `${reportData.type}-report-${new Date().toISOString().split('T')[0]}.pdf`;
      pdf.save(fileName);

      toast.success('PDF report downloaded successfully!', { id: 'pdf-export' });
    } catch (error) {
      console.error('Error generating PDF:', error);
      toast.error('Failed to generate PDF report', { id: 'pdf-export' });
    }
  };

  // Calculate revenue statistics from current data
  const totalRevenue = reservations?.data?.reduce((sum, r) => sum + (r.total_amount || 0), 0) || 0;
  const totalRooms = rooms.data?.length || 0;
  const occupiedRooms = rooms.data?.filter(room => !room.isAvailable).length || 0;
  const occupancyRate = totalRooms > 0 ? ((occupiedRooms / totalRooms) * 100).toFixed(1) : 0;

  const revenueData = [
    { month: 'Jan', revenue: 45000, bookings: 45 },
    { month: 'Feb', revenue: 52000, bookings: 52 },
    { month: 'Mar', revenue: 48000, bookings: 48 },
    { month: 'Apr', revenue: 61000, bookings: 61 },
    { month: 'May', revenue: 55000, bookings: 55 },
    { month: 'Jun', revenue: 67000, bookings: 67 },
  ];

  const roomTypeData = [
    { name: 'Single', value: 35, color: '#8884d8' },
    { name: 'Double', value: 45, color: '#82ca9d' },
    { name: 'Suite', value: 15, color: '#ffc658' },
    { name: 'Deluxe', value: 5, color: '#ff7300' },
  ];

  const revenueBreakdown = [
    { name: 'Room Revenue', value: 75, color: '#4A148C' },
    { name: 'Services', value: 15, color: '#E91E63' },
    { name: 'Other', value: 10, color: '#FFD700' },
  ];

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Box
        sx={{
          width: '100%',
          p: { xs: 1.5, sm: 2 },
          maxHeight: '78vh',
          overflowY: 'auto'
        }}
      >
        <PageHeader
          title="Revenue Management"
          subtitle="Monitor and analyze hotel revenue performance"
        />

        {/* Date Range Selector */}
        <Paper sx={{ p: 3, mb: 4 }}>
          <Typography variant="h6" fontWeight={600} gutterBottom>
            Revenue Report Parameters
          </Typography>
          <Grid container spacing={3} alignItems="center">
            <Grid item xs={12} sm={4}>
              <DatePicker
                label="Start Date"
                value={dateRange.startDate}
                onChange={(date) => setDateRange({ ...dateRange, startDate: date })}
                renderInput={(params) => <TextField {...params} fullWidth />}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <DatePicker
                label="End Date"
                value={dateRange.endDate}
                onChange={(date) => setDateRange({ ...dateRange, endDate: date })}
                renderInput={(params) => <TextField {...params} fullWidth />}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <Button
                variant="contained"
                startIcon={<Download />}
                onClick={exportReport}
                disabled={!reportData}
                fullWidth
                sx={{
                  background: 'linear-gradient(135deg, var(--luxury-primary) 0%, var(--luxury-secondary) 100%)',
                  '&:hover': {
                    background: 'linear-gradient(135deg, var(--luxury-secondary) 0%, var(--luxury-primary) 100%)',
                  }
                }}
              >
                Export Report
              </Button>
            </Grid>
          </Grid>
        </Paper>

        {/* Overview Stats */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '15vw' }}>
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Total Revenue
                    </Typography>
                    <Typography variant="h4" fontWeight={700}>
                      LKR {totalRevenue.toLocaleString()}
                    </Typography>
                  </Box>
                  <AttachMoney color="success" sx={{ fontSize: 40 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '15vw' }}>
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Average Daily Rate
                    </Typography>
                    <Typography variant="h4" fontWeight={700}>
                      LKR 4,200
                    </Typography>
                  </Box>
                  <TrendingUp color="primary" sx={{ fontSize: 40 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '15vw' }}>
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Occupancy Rate
                    </Typography>
                    <Typography variant="h4" fontWeight={700}>
                      {occupancyRate}%
                    </Typography>
                  </Box>
                  <Assessment color="info" sx={{ fontSize: 40 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '15vw' }}>
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Revenue per Room
                    </Typography>
                    <Typography variant="h4" fontWeight={700}>
                      LKR 8,400
                    </Typography>
                  </Box>
                  <AttachMoney color="warning" sx={{ fontSize: 40 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Revenue Tabs */}
        <Paper sx={{ mb: 4 }}>
          <Tabs value={activeTab} onChange={handleTabChange} variant="fullWidth">
            <Tab label="Revenue Trends" icon={<LineChartIcon />} iconPosition="start" />
            <Tab label="Revenue Breakdown" icon={<PieChartIcon />} iconPosition="start" />
            <Tab label="Performance Analysis" icon={<BarChartIcon />} iconPosition="start" />
          </Tabs>
        </Paper>

        {/* Revenue Content */}
        <Grid container spacing={3}>
          {activeTab === 0 && (
            <Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'start', alignItems: 'start', width: '100%' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, width: '100%' }}>
                <Typography variant="h6" fontWeight={600}>
                  Revenue Trends Analysis
                </Typography>
                <Button
                  variant="contained"
                  startIcon={loading ? <CircularProgress size={20} /> : <Assessment />}
                  onClick={() => generateReport('revenue')}
                  disabled={loading}
                  sx={{
                    background: 'linear-gradient(135deg, var(--luxury-primary) 0%, var(--luxury-secondary) 100%)',
                    '&:hover': {
                      background: 'linear-gradient(135deg, var(--luxury-secondary) 0%, var(--luxury-primary) 100%)',
                    }
                  }}
                >
                  Generate Revenue Report
                </Button>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'start', alignItems: 'center', mb: 2, gap: 2, width: '100%' }}>
                <ChartCard title="Monthly Revenue Trend" height={400}>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={revenueData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip formatter={(value) => [`LKR ${value.toLocaleString()}`, 'Revenue']} />
                      <Legend />
                      <Line type="monotone" dataKey="revenue" stroke="#4A148C" strokeWidth={3} />
                    </LineChart>
                  </ResponsiveContainer>
                </ChartCard>
                <ChartCard title="Room Type Distribution" height={400}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={roomTypeData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {roomTypeData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </ChartCard>
              </Box>
            </Box>
          )}

          {activeTab === 1 && (
            <Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'start', alignItems: 'start', width: '100%' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, width: '100%' }}>
                <Typography variant="h6" fontWeight={600}>
                  Revenue Breakdown
                </Typography>
                <Button
                  variant="contained"
                  startIcon={loading ? <CircularProgress size={20} /> : <Assessment />}
                  onClick={() => generateReport('occupancy')}
                  disabled={loading}
                  sx={{
                    background: 'linear-gradient(135deg, var(--luxury-primary) 0%, var(--luxury-secondary) 100%)',
                    '&:hover': {
                      background: 'linear-gradient(135deg, var(--luxury-secondary) 0%, var(--luxury-primary) 100%)',
                    }
                  }}
                >
                  Generate Breakdown Report
                </Button>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'start', alignItems: 'center', mb: 2, gap: 2, width: '100%' }}>
                <ChartCard title="Revenue by Source" height={400}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={revenueBreakdown}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {revenueBreakdown.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </ChartCard>
                <ChartCard title="Monthly Bookings vs Revenue" height={400}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={revenueData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis yAxisId="left" orientation="left" stroke="#8884d8" />
                      <YAxis yAxisId="right" orientation="right" stroke="#82ca9d" />
                      <Tooltip />
                      <Legend />
                      <Bar yAxisId="left" dataKey="bookings" fill="#4A148C" name="Bookings" />
                      <Bar yAxisId="right" dataKey="revenue" fill="#E91E63" name="Revenue (LKR)" />
                    </BarChart>
                  </ResponsiveContainer>
                </ChartCard>
              </Box>
            </Box>
          )}

          {activeTab === 2 && (
            <Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'start', alignItems: 'start', width: '100%' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, width: '100%' }}>
                <Typography variant="h6" fontWeight={600}>
                  Performance Analysis
                </Typography>
                <Button
                  variant="contained"
                  startIcon={loading ? <CircularProgress size={20} /> : <Assessment />}
                  onClick={() => generateReport('night-audit')}
                  disabled={loading}
                  sx={{
                    background: 'linear-gradient(135deg, var(--luxury-primary) 0%, var(--luxury-secondary) 100%)',
                    '&:hover': {
                      background: 'linear-gradient(135deg, var(--luxury-secondary) 0%, var(--luxury-primary) 100%)',
                    }
                  }}
                >
                  Generate Performance Report
                </Button>
              </Box>
              <Box sx={{ width: '100%' }}>
                <Alert severity="info" sx={{ mb: 3 }}>
                  Performance analysis provides comprehensive insights into revenue patterns, occupancy trends, and operational efficiency.
                </Alert>
                {reportData?.type === 'night-audit' && (
                  <Paper sx={{ p: 3 }}>
                    <Typography variant="h6" gutterBottom>
                      Performance Analysis Summary
                    </Typography>
                    <pre style={{ whiteSpace: 'pre-wrap', fontFamily: 'monospace' }}>
                      {JSON.stringify(reportData.data, null, 2)}
                    </pre>
                  </Paper>
                )}
              </Box>
            </Box>
          )}
        </Grid>

        {/* Report Results */}
        {reportData && (
          <Box sx={{ width: '100%', mt: 4 }}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              Revenue Report Results
            </Typography>
            <Grid container spacing={3}>
              {/* Key Metrics Cards */}
              <Grid item xs={12} sm={6} md={4}>
                <Card>
                  <CardContent>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Total Revenue
                    </Typography>
                    <Typography variant="h4" fontWeight={700} color="primary">
                      LKR {reportData.data.total_revenue?.toLocaleString() || '0'}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <Card>
                  <CardContent>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Room Revenue
                    </Typography>
                    <Typography variant="h4" fontWeight={700} color="secondary">
                      LKR {reportData.data.room_revenue?.toLocaleString() || '0'}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <Card>
                  <CardContent>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Service Revenue
                    </Typography>
                    <Typography variant="h4" fontWeight={700} sx={{ color: '#FFD700' }}>
                      LKR {reportData.data.service_revenue?.toLocaleString() || '0'}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>

              {/* Revenue Breakdown by Room Type */}
              {reportData.data.by_room_type && Object.keys(reportData.data.by_room_type).length > 0 && (
                <Grid item xs={12} md={6}>
                  <ChartCard title="Revenue by Room Type" height={350}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={Object.entries(reportData.data.by_room_type).map(([type, amount]) => ({
                        type: type.charAt(0).toUpperCase() + type.slice(1),
                        revenue: amount || 0
                      }))}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="type" />
                        <YAxis />
                        <Tooltip formatter={(value) => [`LKR ${value.toLocaleString()}`, 'Revenue']} />
                        <Bar dataKey="revenue" fill="#4A148C" />
                      </BarChart>
                    </ResponsiveContainer>
                  </ChartCard>
                </Grid>
              )}

              {/* Revenue Breakdown by Channel */}
              {reportData.data.by_channel && Object.keys(reportData.data.by_channel).length > 0 && (
                <Grid item xs={12} md={6}>
                  <ChartCard title="Revenue by Channel" height={350}>
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={Object.entries(reportData.data.by_channel).map(([channel, amount]) => ({
                            name: channel.charAt(0).toUpperCase() + channel.slice(1),
                            value: amount || 0
                          }))}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {Object.entries(reportData.data.by_channel).map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={['#4A148C', '#E91E63', '#FFD700', '#607D8B'][index % 4]} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value) => [`LKR ${value.toLocaleString()}`, 'Revenue']} />
                      </PieChart>
                    </ResponsiveContainer>
                  </ChartCard>
                </Grid>
              )}
            </Grid>

            {/* Export Button */}
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
              <Button
                variant="outlined"
                startIcon={<Download />}
                onClick={exportReport}
                sx={{
                  borderColor: 'var(--luxury-primary)',
                  color: 'var(--luxury-primary)',
                  '&:hover': {
                    borderColor: 'var(--luxury-secondary)',
                    backgroundColor: 'rgba(var(--luxury-primary-rgb, 74, 20, 140), 0.05)',
                  }
                }}
              >
                Export PDF Report
              </Button>
            </Box>
          </Box>
        )}
      </Box>
    </LocalizationProvider>
  );
};

export default ManagerRevenue;