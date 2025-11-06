import { Grid, Card, CardContent, Box, Typography, useTheme, alpha } from '@mui/material';

const DashboardStats = ({ stats }) => {
  const theme = useTheme();

  return (
    <Grid container spacing={3} sx={{ mb: 4 }}>
      {stats.map((stat, index) => (
        <Grid item xs={12} sm={6} md={3} key={index}>
          <Card
            elevation={0}
            sx={{
              background: theme.palette.mode === 'dark'
                ? `linear-gradient(135deg, ${alpha(stat.color || theme.palette.primary.main, 0.15)} 0%, ${alpha(stat.color || theme.palette.primary.main, 0.1)} 100%)`
                : `linear-gradient(135deg, ${alpha(stat.color || theme.palette.primary.main, 0.1)} 0%, ${alpha(stat.color || theme.palette.primary.main, 0.05)} 100%)`,
              backdropFilter: 'blur(10px)',
              border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
              borderRadius: 3,
              transition: 'all 0.3s ease',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: '0 12px 35px rgba(0,0,0,0.1)',
              }
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="body2" color="text.secondary" gutterBottom sx={{ fontWeight: 500 }}>
                    {stat.title}
                  </Typography>
                  <Typography variant="h3" fontWeight={700} sx={{ mb: 0.5 }}>
                    {stat.value}
                    {stat.suffix && (
                      <Typography component="span" variant="h5" sx={{ ml: 1 }}>
                        {stat.suffix}
                      </Typography>
                    )}
                  </Typography>
                  {stat.subtitle && (
                    <Typography variant="caption" color="text.secondary">
                      {stat.subtitle}
                    </Typography>
                  )}
                  {stat.trend && (
                    <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                      <Typography
                        variant="caption"
                        sx={{
                          color: stat.trend === 'up' ? 'success.main' : 'error.main',
                          fontWeight: 600
                        }}
                      >
                        {stat.trendValue}
                      </Typography>
                    </Box>
                  )}
                </Box>
                <Box sx={{
                  width: 60,
                  height: 60,
                  borderRadius: '50%',
                  background: `linear-gradient(135deg, ${stat.color || theme.palette.primary.main} 0%, ${alpha(stat.color || theme.palette.primary.main, 0.8)} 100%)`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: `0 6px 20px ${alpha(stat.color || theme.palette.primary.main, 0.3)}`,
                }}>
                  {stat.icon && <stat.icon sx={{ fontSize: 28, color: 'white' }} />}
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  );
};

export default DashboardStats;