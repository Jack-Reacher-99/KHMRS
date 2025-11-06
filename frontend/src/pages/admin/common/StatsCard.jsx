import { Box, Typography, useTheme, alpha } from '@mui/material';

const StatsCard = ({
  title,
  value,
  icon: Icon,
  color = 'primary',
  size = 'medium',
  sx = {}
}) => {
  const theme = useTheme();

  const sizeConfig = {
    small: { p: 1.5, iconSize: 24, titleSize: 'caption', valueSize: 'h5' },
    medium: { p: 2, iconSize: 32, titleSize: 'caption', valueSize: 'h4' },
    large: { p: 3, iconSize: 40, titleSize: 'body2', valueSize: 'h3' }
  };

  const config = sizeConfig[size];

  return (
    <Box
      sx={{
        p: config.p,
        background: theme.palette.mode === 'dark'
          ? `linear-gradient(135deg, ${alpha(theme.palette[color].main, 0.15)} 0%, ${alpha(theme.palette[color].main, 0.1)} 100%)`
          : `linear-gradient(135deg, ${alpha(theme.palette[color].main, 0.1)} 0%, ${alpha(theme.palette[color].main, 0.05)} 100%)`,
        backdropFilter: 'blur(10px)',
        border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
        borderRadius: 2,
        minWidth: '17vw', 
        transition: 'all 0.3s ease',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: '0 8px 25px rgba(0,0,0,0.1)',
        },
        ...sx
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Box>
          <Typography
            variant={config.titleSize}
            color="text.secondary"
            sx={{ fontSize: '0.7rem', fontWeight: 500 }}
          >
            {title}
          </Typography>
          <Typography
            variant={config.valueSize}
            fontWeight={700}
            color={`${color}.main`}
          >
            {value}
          </Typography>
        </Box>
        {Icon && <Icon sx={{ fontSize: config.iconSize, color: `${color}.main`, opacity: 0.8 }} />}
      </Box>
    </Box>
  );
};

export default StatsCard;