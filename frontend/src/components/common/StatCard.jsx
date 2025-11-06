import { Card, CardContent, Box, Typography, useTheme } from '@mui/material';
import { TrendingUp, TrendingDown } from '@mui/icons-material';

const StatCard = ({
  title,
  value,
  icon: Icon,
  color = 'primary',
  trend,
  trendValue,
  suffix = '',
  compact = false
}) => {
  const theme = useTheme();
  
  const colorMap = {
    primary: theme.palette.primary.main,
    secondary: theme.palette.secondary.main,
    success: theme.palette.success.main,
    error: theme.palette.error.main,
    warning: theme.palette.warning.main,
    info: theme.palette.info.main,
  };

  const bgColor = colorMap[color] || theme.palette.primary.main;

  return (
    <Card sx={{
      height: '100%',
      minWidth: compact ? 'auto' : '17vw',
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      '&:hover': {
        transform: 'translateY(-2px)',
        boxShadow: theme => `0 8px 24px ${theme.palette.mode === 'dark' ? 'rgba(0,0,0,0.4)' : 'rgba(102, 126, 234, 0.15)'}`
      }
    }}>
      <CardContent sx={{ p: compact ? 2 : 3 }}>
        <Box sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          mb: compact ? 1 : 2
        }}>
          <Box sx={{
            p: compact ? 1 : 1.5,
            borderRadius: 2,
            bgcolor: `${bgColor}15`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Icon sx={{ color: bgColor, fontSize: compact ? 24 : 28 }} />
          </Box>
          {trend && !compact && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              {trend === 'up' ? (
                <TrendingUp sx={{ color: 'success.main', fontSize: 20 }} />
              ) : (
                <TrendingDown sx={{ color: 'error.main', fontSize: 20 }} />
              )}
              <Typography
                variant="body2"
                sx={{ color: trend === 'up' ? 'success.main' : 'error.main', fontWeight: 600 }}
              >
                {trendValue}
              </Typography>
            </Box>
          )}
        </Box>
        <Typography
          variant={compact ? "h5" : "h4"}
          fontWeight={700}
          gutterBottom
          sx={{ fontSize: compact ? '1.25rem' : undefined }}
        >
          {value}{suffix}
        </Typography>
        <Typography
          variant={compact ? "caption" : "body2"}
          color="text.secondary"
          sx={{ fontSize: compact ? '0.75rem' : undefined }}
        >
          {title}
        </Typography>
      </CardContent>
    </Card>
  );
};

export default StatCard;
