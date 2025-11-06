import { useState } from 'react';
import {
  Typography,
  Paper,
  Box,
  Button,
  Grid,
  Alert,
  useTheme,
  alpha,
  Card,
  CardContent,
  Tabs,
  Tab,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  IconButton,
  Collapse,
  Chip,
} from '@mui/material';
import {
  Assessment,
  Download,
  TrendingUp,
  BarChart as BarChartIcon,
  PieChart as PieChartIcon,
  ShowChart,
  FileDownload,
  DateRange,
  ExpandMore,
  ExpandLess,
  Refresh,
  FilterList,
  Search, 
} from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { reportService } from '../../services/reportService';
import ChartCard from '../../components/common/ChartCard';
import { LineChart as RechartsLineChart, Line, BarChart as RechartsBarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer, PieChart as RechartsPieChart, Pie, Cell } from 'recharts';
import toast from 'react-hot-toast';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const ReportsManagement = () => {
  const theme = useTheme();
  const [activeTab, setActiveTab] = useState(0);
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState(null);
  const [dateRange, setDateRange] = useState({
    startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
    endDate: new Date(),
  });
  const [reportType, setReportType] = useState('occupancy');
  const [expandedSections, setExpandedSections] = useState({
    configuration: true,
    results: false,
    analytics: true
  });

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const generateReport = async () => {
    setLoading(true);
    try {
      const params = {
        startDate: dateRange.startDate.toISOString().split('T')[0],
        endDate: dateRange.endDate.toISOString().split('T')[0],
      };

      let data;
      switch (reportType) {
        case 'occupancy':
          data = await reportService.getOccupancyReport(params);
          break;
        case 'revenue':
          data = await reportService.getRevenueReport(params);
          break;
        case 'night-audit':
          data = await reportService.getNightAudit(params);
          break;
        default:
          throw new Error('Invalid report type');
      }

      setReportData({ type: reportType, data, params });
      toast.success('Report generated successfully');
    } catch (error) {
      console.error('Error generating report:', error);
      toast.error('Failed to generate report');
    } finally {
      setLoading(false);
    }
  };

  const exportReport = () => {
    if (!reportData) return;

    const dataStr = JSON.stringify(reportData, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);

    const exportFileDefaultName = `${reportData.type}-report-${new Date().toISOString().split('T')[0]}.json`;

    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    toast.success('Report exported successfully');
  };

  const generatePDFReport = async () => {
    try {
      toast.loading('Generating PDF report...', { id: 'pdf-generation' });

      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      let yPosition = 20;

      // Add header
      pdf.setFontSize(20);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Hotel Management System - Analytics Report', pageWidth / 2, yPosition, { align: 'center' });
      yPosition += 15;

      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Generated on: ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`, pageWidth / 2, yPosition, { align: 'center' });
      yPosition += 10;

      if (dateRange.startDate && dateRange.endDate) {
        pdf.text(`Report Period: ${dateRange.startDate.toLocaleDateString()} - ${dateRange.endDate.toLocaleDateString()}`, pageWidth / 2, yPosition, { align: 'center' });
        yPosition += 15;
      }

      // Add section based on active tab
      const tabTitles = ['Revenue Analytics', 'Occupancy Analytics', 'Customer Analytics'];
      pdf.setFontSize(16);
      pdf.setFont('helvetica', 'bold');
      pdf.text(tabTitles[activeTab], 20, yPosition);
      yPosition += 10;

      // Add summary data
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');

      if (activeTab === 0) {
        // Revenue Analytics
        pdf.text('Revenue Summary:', 20, yPosition);
        yPosition += 8;
        const totalRevenue = revenueData.reduce((sum, item) => sum + item.revenue, 0);
        const totalBookings = revenueData.reduce((sum, item) => sum + item.bookings, 0);
        pdf.text(`Total Revenue: LKR ${totalRevenue.toLocaleString()}`, 30, yPosition);
        yPosition += 6;
        pdf.text(`Total Bookings: ${totalBookings}`, 30, yPosition);
        yPosition += 6;
        pdf.text(`Average Revenue per Booking: LKR ${(totalRevenue / totalBookings).toFixed(2)}`, 30, yPosition);
        yPosition += 15;

        // Payment methods
        pdf.text('Payment Methods Distribution:', 20, yPosition);
        yPosition += 8;
        paymentMethodsData.forEach(method => {
          pdf.text(`${method.name}: ${method.value}%`, 30, yPosition);
          yPosition += 6;
        });

      } else if (activeTab === 1) {
        // Occupancy Analytics
        pdf.text('Occupancy Summary:', 20, yPosition);
        yPosition += 8;
        const totalOccupancy = occupancyData.reduce((sum, item) => sum + item.value, 0);
        pdf.text(`Total Occupancy Rate: ${totalOccupancy}%`, 30, yPosition);
        yPosition += 10;

        pdf.text('Room Type Distribution:', 20, yPosition);
        yPosition += 8;
        occupancyData.forEach(room => {
          pdf.text(`${room.name}: ${room.value}%`, 30, yPosition);
          yPosition += 6;
        });

      } else if (activeTab === 2) {
        // Customer Analytics
        pdf.text('Customer Growth Summary:', 20, yPosition);
        yPosition += 8;
        const totalNewCustomers = customerStats.reduce((sum, item) => sum + item.newCustomers, 0);
        const totalReturningCustomers = customerStats.reduce((sum, item) => sum + item.returningCustomers, 0);
        pdf.text(`Total New Customers: ${totalNewCustomers}`, 30, yPosition);
        yPosition += 6;
        pdf.text(`Total Returning Customers: ${totalReturningCustomers}`, 30, yPosition);
        yPosition += 6;
        pdf.text(`Customer Retention Rate: ${((totalReturningCustomers / (totalNewCustomers + totalReturningCustomers)) * 100).toFixed(1)}%`, 30, yPosition);
      }

      // Add charts as images (if available)
      try {
        const chartElements = document.querySelectorAll('.recharts-wrapper');
        if (chartElements.length > 0) {
          yPosition += 10;
          pdf.setFontSize(12);
          pdf.setFont('helvetica', 'bold');
          pdf.text('Charts:', 20, yPosition);
          yPosition += 10;

          for (let i = 0; i < Math.min(chartElements.length, 2); i++) {
            const canvas = await html2canvas(chartElements[i], {
              scale: 2,
              useCORS: true,
              allowTaint: true,
            });
            const imgData = canvas.toDataURL('image/png');

            // Calculate dimensions to fit the page
            const imgWidth = pageWidth - 40;
            const imgHeight = (canvas.height * imgWidth) / canvas.width;

            if (yPosition + imgHeight > pageHeight - 20) {
              pdf.addPage();
              yPosition = 20;
            }

            pdf.addImage(imgData, 'PNG', 20, yPosition, imgWidth, imgHeight);
            yPosition += imgHeight + 10;
          }
        }
      } catch (chartError) {
        console.warn('Could not capture charts for PDF:', chartError);
      }

      // Add footer
      const pageCount = pdf.internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        pdf.setPage(i);
        pdf.setFontSize(8);
        pdf.setFont('helvetica', 'normal');
        pdf.text(`Page ${i} of ${pageCount}`, pageWidth - 30, pageHeight - 10);
        pdf.text('HotelPMS - Professional Suite', 20, pageHeight - 10);
      }

      // Save the PDF
      const fileName = `${tabTitles[activeTab].toLowerCase().replace(' ', '-')}-report-${new Date().toISOString().split('T')[0]}.pdf`;
      pdf.save(fileName);

      toast.success('PDF report generated successfully!', { id: 'pdf-generation' });
    } catch (error) {
      console.error('Error generating PDF:', error);
      toast.error('Failed to generate PDF report', { id: 'pdf-generation' });
    }
  };

  // Mock data for demonstration - in real app, this would come from the API
  const revenueData = [
    { month: 'Jan', revenue: 45000, bookings: 45 },
    { month: 'Feb', revenue: 52000, bookings: 52 },
    { month: 'Mar', revenue: 48000, bookings: 48 },
    { month: 'Apr', revenue: 61000, bookings: 61 },
    { month: 'May', revenue: 55000, bookings: 55 },
    { month: 'Jun', revenue: 67000, bookings: 67 },
  ];

  const occupancyData = [
    { name: 'Single', value: 35, color: '#8884d8' },
    { name: 'Double', value: 45, color: '#82ca9d' },
    { name: 'Suite', value: 15, color: '#ffc658' },
    { name: 'Deluxe', value: 5, color: '#ff7300' },
  ];

  const paymentMethodsData = [
    { name: 'Card', value: 65, color: '#8884d8' },
    { name: 'Cash', value: 25, color: '#82ca9d' },
    { name: 'Bank Transfer', value: 10, color: '#ffc658' },
  ];

  const customerStats = [
    { month: 'Jan', newCustomers: 12, returningCustomers: 8 },
    { month: 'Feb', newCustomers: 15, returningCustomers: 10 },
    { month: 'Mar', newCustomers: 18, returningCustomers: 12 },
    { month: 'Apr', newCustomers: 22, returningCustomers: 15 },
    { month: 'May', newCustomers: 20, returningCustomers: 18 },
    { month: 'Jun', newCustomers: 25, returningCustomers: 20 },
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
        {/* Compact Header with Quick Actions */}
        <Box
          sx={{
            mb: 3,
            background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.08)} 0%, ${alpha(theme.palette.primary.main, 0.04)} 100%)`,
            p: 2.5,
            borderRadius: 2,
            border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
          }}
        >
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 2 }}>
            <Box>
              <Typography
                variant="h5"
                fontWeight={600}
                sx={{
                  fontSize: { xs: '1.25rem', sm: '1.5rem' },
                  textAlign: { xs: 'center', sm: 'left' },
                  background: theme.palette.mode === 'dark'
                    ? 'linear-gradient(135deg, #fff 30%, #a0a0a0 100%)'
                    : 'linear-gradient(135deg, #333 30%, #666 100%)',
                  backgroundClip: 'text',
                  WebkitBackgroundClip: 'text',
                  color: 'transparent',
                  mb: 0.5,
                }}
              >
                Reports & Analytics
              </Typography>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ textAlign: { xs: 'center', sm: 'left' }, fontSize: '0.875rem' }}
              >
                Generate comprehensive reports and view detailed analytics
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              <Button
                variant="outlined"
                startIcon={<Refresh />}
                onClick={() => {
                  setReportData(null);
                  setDateRange({
                    startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
                    endDate: new Date(),
                  });
                }}
                size="small"
                aria-label="Reset all filters and data"
              >
                Reset
              </Button>
              <Chip
                label={`${reportData ? '1' : '0'} Report${reportData ? '' : 's'} Generated`}
                color={reportData ? 'success' : 'default'}
                size="small"
                sx={{ fontWeight: 500 }}
              />
            </Box>
          </Box>
        </Box>

        {/* Collapsible Report Configuration */}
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
                mb: expandedSections.configuration ? 2 : 0,
                cursor: 'pointer'
              }}
              onClick={() => toggleSection('configuration')}
              role="button"
              tabIndex={0}
              aria-expanded={expandedSections.configuration}
              aria-controls="configuration-section"
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  toggleSection('configuration');
                }
              }}
            >
              <Typography variant="h6" fontWeight={600} sx={{ fontSize: '1.125rem' }}>
                Report Configuration
              </Typography>
              <IconButton size="small" aria-label={expandedSections.configuration ? "Collapse configuration section" : "Expand configuration section"}>
                {expandedSections.configuration ? <ExpandLess /> : <ExpandMore />}
              </IconButton>
            </Box>
            <Collapse in={expandedSections.configuration} id="configuration-section">
              <Grid container spacing={2} alignItems="center">
                <Grid item xs={12} sm={6} md={3}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Report Type</InputLabel>
                    <Select
                      value={reportType}
                      onChange={(e) => setReportType(e.target.value)}
                      label="Report Type"
                      aria-label="Select report type"
                    >
                      <MenuItem value="occupancy">Occupancy Report</MenuItem>
                      <MenuItem value="revenue">Revenue Report</MenuItem>
                      <MenuItem value="night-audit">Night Audit</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={3} md={2}>
                  <DatePicker
                    label="Start Date"
                    value={dateRange.startDate}
                    onChange={(date) => setDateRange({ ...dateRange, startDate: date })}
                    renderInput={(params) => <TextField {...params} fullWidth size="small" aria-label="Select start date" />}
                  />
                </Grid>
                <Grid item xs={12} sm={3} md={2}>
                  <DatePicker
                    label="End Date"
                    value={dateRange.endDate}
                    onChange={(date) => setDateRange({ ...dateRange, endDate: date })}
                    renderInput={(params) => <TextField {...params} fullWidth size="small" aria-label="Select end date" />}
                  />
                </Grid>
                <Grid item xs={12} sm={12} md={5}>
                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                    <Button
                      variant="contained"
                      startIcon={<Assessment />}
                      onClick={generateReport}
                      disabled={loading}
                      size="small"
                      aria-label="Generate report"
                    >
                      Generate
                    </Button>
                    <Button
                      variant="contained"
                      startIcon={<FileDownload />}
                      onClick={generatePDFReport}
                      color="secondary"
                      size="small"
                      sx={{
                        background: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%)',
                        '&:hover': {
                          background: 'linear-gradient(135deg, #ee5a24 0%, #ff6b6b 100%)',
                        },
                      }}
                      aria-label="Generate PDF report"
                    >
                      PDF
                    </Button>
                    {reportData && (
                      <Button
                        variant="outlined"
                        startIcon={<Download />}
                        onClick={exportReport}
                        size="small"
                        aria-label="Export report data"
                      >
                        Export
                      </Button>
                    )}
                  </Box>
                </Grid>
              </Grid>
            </Collapse>
          </CardContent>
        </Card>

        {/* Collapsible Report Results */}
        {reportData && (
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
                  mb: expandedSections.results ? 2 : 0,
                  cursor: 'pointer'
                }}
                onClick={() => toggleSection('results')}
                role="button"
                tabIndex={0}
                aria-expanded={expandedSections.results}
                aria-controls="results-section"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    toggleSection('results');
                  }
                }}
              >
                <Typography variant="h6" fontWeight={600} sx={{ fontSize: '1.125rem' }}>
                  Report Results - {reportData.type.charAt(0).toUpperCase() + reportData.type.slice(1)} Report
                </Typography>
                <IconButton size="small" aria-label={expandedSections.results ? "Collapse results section" : "Expand results section"}>
                  {expandedSections.results ? <ExpandLess /> : <ExpandMore />}
                </IconButton>
              </Box>
              <Collapse in={expandedSections.results} id="results-section">
                <Typography variant="body2" color="text.secondary" gutterBottom sx={{ fontSize: '0.875rem' }}>
                  Period: {reportData.params.startDate} to {reportData.params.endDate}
                </Typography>
                <Box sx={{
                  mt: 1.5,
                  p: 1.5,
                  bgcolor: alpha(theme.palette.background.paper, 0.5),
                  borderRadius: 1,
                  fontFamily: 'monospace',
                  fontSize: '0.75rem',
                  maxHeight: '200px',
                  overflow: 'auto',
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
                }}>
                  <pre style={{ margin: 0, whiteSpace: 'pre-wrap' }}>
                    {JSON.stringify(reportData.data, null, 2)}
                  </pre>
                </Box>
              </Collapse>
            </CardContent>
          </Card>
        )}

        {/* Collapsible Analytics Tabs */}
        <Card
          sx={{
            mb: 3,
            background: `linear-gradient(135deg, ${alpha(theme.palette.success.main, 0.08)} 0%, ${alpha(theme.palette.success.main, 0.04)} 100%)`,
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
                mb: expandedSections.analytics ? 2 : 0,
                cursor: 'pointer'
              }}
              onClick={() => toggleSection('analytics')}
              role="button"
              tabIndex={0}
              aria-expanded={expandedSections.analytics}
              aria-controls="analytics-section"
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  toggleSection('analytics');
                }
              }}
            >
              <Typography variant="h6" fontWeight={600} sx={{ fontSize: '1.125rem' }}>
                Analytics Dashboard
              </Typography>
              <IconButton size="small" aria-label={expandedSections.analytics ? "Collapse analytics section" : "Expand analytics section"}>
                {expandedSections.analytics ? <ExpandLess /> : <ExpandMore />}
              </IconButton>
            </Box>
            <Collapse in={expandedSections.analytics} id="analytics-section">
              <Tabs
                value={activeTab}
                onChange={handleTabChange}
                variant="fullWidth"
                aria-label="Analytics sections"
                sx={{
                  minHeight: '48px',
                  '& .MuiTab-root': {
                    fontSize: '0.875rem',
                    minHeight: '48px',
                    textTransform: 'none',
                    fontWeight: 500,
                    '&.Mui-selected': {
                      background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.1)} 0%, ${alpha(theme.palette.primary.main, 0.05)} 100%)`,
                    }
                  }
                }}
              >
                <Tab label="Revenue" aria-controls="revenue-panel" />
                <Tab label="Occupancy" aria-controls="occupancy-panel" />
                <Tab label="Customer" aria-controls="customer-panel" />
              </Tabs>
            </Collapse>
          </CardContent>
        </Card>

        {/* Compact Analytics Content */}
        <Box sx={{ mb: 3 }}>
          <Box
            role="tabpanel"
            id={`${['revenue', 'occupancy', 'customer'][activeTab]}-panel`}
            aria-labelledby={`tab-${activeTab}`}
          >
            {activeTab === 0 && (
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <ChartCard title="Monthly Revenue Trend" height={320}>
                    <ResponsiveContainer width="100%" height="100%">
                      <RechartsLineChart data={revenueData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" fontSize={11} />
                        <YAxis fontSize={11} />
                        <RechartsTooltip formatter={(value) => [`LKR ${value.toLocaleString()}`, 'Revenue']} />
                        <Legend wrapperStyle={{ fontSize: '11px' }} />
                        <Line type="monotone" dataKey="revenue" stroke="#8884d8" strokeWidth={2} />
                      </RechartsLineChart>
                    </ResponsiveContainer>
                  </ChartCard>
                </Grid>
                <Grid item xs={12} md={6}>
                  <ChartCard title="Revenue vs Bookings" height={280}>
                    <ResponsiveContainer width="100%" height="100%">
                      <RechartsBarChart data={revenueData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" fontSize={10} />
                        <YAxis yAxisId="left" orientation="left" stroke="#8884d8" fontSize={10} />
                        <YAxis yAxisId="right" orientation="right" stroke="#82ca9d" fontSize={10} />
                        <RechartsTooltip />
                        <Legend wrapperStyle={{ fontSize: '10px' }} />
                        <Bar yAxisId="left" dataKey="bookings" fill="#8884d8" name="Bookings" />
                        <Bar yAxisId="right" dataKey="revenue" fill="#82ca9d" name="Revenue (LKR)" />
                      </RechartsBarChart>
                    </ResponsiveContainer>
                  </ChartCard>
                </Grid>
                <Grid item xs={12} md={6}>
                  <ChartCard title="Payment Methods" height={280}>
                    <ResponsiveContainer width="100%" height="100%">
                      <RechartsPieChart>
                        <Pie
                          data={paymentMethodsData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                          outerRadius={65}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {paymentMethodsData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <RechartsTooltip />
                      </RechartsPieChart>
                    </ResponsiveContainer>
                  </ChartCard>
                </Grid>
              </Grid>
            )}

            {activeTab === 1 && (
              <Grid container spacing={2}>
                <Grid item xs={12} md={8}>
                  <ChartCard title="Room Type Occupancy" height={320}>
                    <ResponsiveContainer width="100%" height="100%">
                      <RechartsBarChart data={occupancyData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" fontSize={11} />
                        <YAxis fontSize={11} />
                        <RechartsTooltip />
                        <Legend wrapperStyle={{ fontSize: '11px' }} />
                        <Bar dataKey="value" fill="#8884d8" name="Occupancy %" />
                      </RechartsBarChart>
                    </ResponsiveContainer>
                  </ChartCard>
                </Grid>
                <Grid item xs={12} md={4}>
                  <ChartCard title="Room Distribution" height={320}>
                    <ResponsiveContainer width="100%" height="100%">
                      <RechartsPieChart>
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
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <RechartsTooltip />
                      </RechartsPieChart>
                    </ResponsiveContainer>
                  </ChartCard>
                </Grid>
              </Grid>
            )}

            {activeTab === 2 && (
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <ChartCard title="Customer Growth" height={320}>
                    <ResponsiveContainer width="100%" height="100%">
                      <RechartsLineChart data={customerStats}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" fontSize={11} />
                        <YAxis fontSize={11} />
                        <RechartsTooltip />
                        <Legend wrapperStyle={{ fontSize: '11px' }} />
                        <Line type="monotone" dataKey="newCustomers" stroke="#8884d8" strokeWidth={2} name="New Customers" />
                        <Line type="monotone" dataKey="returningCustomers" stroke="#82ca9d" strokeWidth={2} name="Returning Customers" />
                      </RechartsLineChart>
                    </ResponsiveContainer>
                  </ChartCard>
                </Grid>
              </Grid>
            )}
          </Box>
        </Box>

        {/* Compact Summary Cards */}
        <Grid container spacing={2} sx={{ mt: 1, mb: 3 }}>
          <Grid item xs={6} sm={3}>
            <Card elevation={0} sx={{ borderRadius: 2, border: `1px solid ${alpha(theme.palette.divider, 0.1)}` }}>
              <CardContent sx={{ p: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
                      Reports
                    </Typography>
                    <Typography variant="h5" fontWeight={600}>
                      {reportData ? 1 : 0}
                    </Typography>
                  </Box>
                  <Assessment sx={{ fontSize: 28, color: 'success.main' }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={6} sm={3}>
            <Card elevation={0} sx={{ borderRadius: 2, border: `1px solid ${alpha(theme.palette.divider, 0.1)}` }}>
              <CardContent sx={{ p: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
                      Analytics
                    </Typography>
                    <Typography variant="h5" fontWeight={600}>
                      3
                    </Typography>
                  </Box>
                  <BarChartIcon sx={{ fontSize: 28, color: 'primary.main' }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={6} sm={3}>
            <Card elevation={0} sx={{ borderRadius: 2, border: `1px solid ${alpha(theme.palette.divider, 0.1)}` }}>
              <CardContent sx={{ p: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
                      Data Points
                    </Typography>
                    <Typography variant="h5" fontWeight={600}>
                      24
                    </Typography>
                  </Box>
                  <ShowChart sx={{ fontSize: 28, color: 'warning.main' }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={6} sm={3}>
            <Card elevation={0} sx={{ borderRadius: 2, border: `1px solid ${alpha(theme.palette.divider, 0.1)}` }}>
              <CardContent sx={{ p: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
                      Export Ready
                    </Typography>
                    <Typography variant="h5" fontWeight={600}>
                      {reportData ? 'Yes' : 'No'}
                    </Typography>
                  </Box>
                  <FileDownload sx={{ fontSize: 28, color: 'error.main' }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Box>
    </LocalizationProvider>
  );
};

export default ReportsManagement;