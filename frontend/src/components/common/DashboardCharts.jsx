import { Grid, Paper, Typography, Box, useTheme, alpha } from '@mui/material';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

const DashboardCharts = ({ charts }) => {
  const theme = useTheme();

  const renderChart = (chart) => {
    const commonProps = {
      width: "100%",
      height: chart.height || 300,
      data: chart.data,
    };

    switch (chart.type) {
      case 'line':
        return (
          <ResponsiveContainer {...commonProps}>
            <LineChart data={chart.data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey={chart.xKey || 'month'} />
              <YAxis />
              <Tooltip />
              <Legend />
              {chart.lines?.map((line, index) => (
                <Line
                  key={index}
                  type="monotone"
                  dataKey={line.key}
                  stroke={line.color || theme.palette.primary.main}
                  strokeWidth={line.width || 2}
                  name={line.name}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        );

      case 'bar':
        return (
          <ResponsiveContainer {...commonProps}>
            <BarChart data={chart.data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey={chart.xKey || 'month'} />
              <YAxis yAxisId="left" orientation="left" stroke={theme.palette.primary.main} />
              {chart.yAxisRight && (
                <YAxis yAxisId="right" orientation="right" stroke={theme.palette.secondary.main} />
              )}
              <Tooltip />
              <Legend />
              {chart.bars?.map((bar, index) => (
                <Bar
                  key={index}
                  yAxisId={bar.yAxisId || 'left'}
                  dataKey={bar.key}
                  fill={bar.color || theme.palette.primary.main}
                  name={bar.name}
                />
              ))}
            </BarChart>
          </ResponsiveContainer>
        );

      case 'pie':
        return (
          <ResponsiveContainer {...commonProps}>
            <PieChart>
              <Pie
                data={chart.data}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={chart.outerRadius || 80}
                fill={theme.palette.primary.main}
                dataKey={chart.dataKey || 'value'}
              >
                {chart.data?.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={entry.color || theme.palette.primary.main}
                  />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        );

      default:
        return <Typography>Unsupported chart type</Typography>;
    }
  };

  return (
    <Grid container spacing={3}>
      {charts.map((chart, index) => (
        <Grid item xs={12} md={chart.size || 6} key={index}>
          <Paper
            sx={{
              p: 3,
              background: theme.palette.mode === 'dark'
                ? `linear-gradient(135deg, ${alpha(theme.palette.background.paper, 0.8)} 0%, ${alpha(theme.palette.background.paper, 0.6)} 100%)`
                : `linear-gradient(135deg, ${alpha(theme.palette.background.paper, 0.9)} 0%, ${alpha(theme.palette.background.paper, 0.7)} 100%)`,
              backdropFilter: 'blur(20px)',
              border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
              borderRadius: 3,
              boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
            }}
          >
            <Typography variant="h6" fontWeight={600} gutterBottom>
              {chart.title}
            </Typography>
            <Box sx={{ mt: 2 }}>
              {renderChart(chart)}
            </Box>
          </Paper>
        </Grid>
      ))}
    </Grid>
  );
};

export default DashboardCharts;