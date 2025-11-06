import { Box, Typography, Button, useTheme, alpha } from '@mui/material';

const PageHeader = ({
  title,
  subtitle,
  onClick,
  text,
  ariaLabel,
  icon,
  sx = {}
}) => {
  const theme = useTheme();

  return (
    <Box
      sx={{
        mb: { xs: 3, md: 4 },
        display: 'flex',
        flexDirection: { xs: 'column', sm: 'row' },
        justifyContent: 'space-between',
        alignItems: { xs: 'stretch', sm: 'center' },
        gap: { xs: 2, sm: 0 },
        background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.1)} 0%, ${alpha(theme.palette.primary.main, 0.05)} 100%)`,
        p: 3,
        borderRadius: 3,
        border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
        ...sx
      }}
    >
      <Box>
        <Typography
          variant="h6"
          fontWeight={700}
          sx={{
            fontSize: { xs: '1.75rem', sm: '2rem', md: '1.25rem' },
            textAlign: { xs: 'center', sm: 'left' },
            background: theme.palette.mode === 'dark'
              ? 'linear-gradient(135deg, #fff 30%, #a0a0a0 100%)'
              : 'linear-gradient(135deg, #333 30%, #666 100%)',
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            color: 'transparent',
            mb: 1,
          }}
        >
          {title}
        </Typography>
        {subtitle && (
          <Typography
            variant="body1"
            color="text.secondary"
            sx={{ textAlign: { xs: 'center', sm: 'left' } }}
          >
            {subtitle}
          </Typography>
        )}
      </Box>
      {(onClick && text) && (
        <Button
          variant="contained"
          startIcon={icon}
          onClick={onClick}
          sx={{
            minWidth: { xs: '100%', sm: 'auto' },
            fontSize: { xs: '0.625rem', sm: '0.75rem' },
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            borderRadius: 2,
            px: 2,
            py: 1,
            fontWeight: 600,
            boxShadow: '0 4px 15px rgba(102, 126, 234, 0.3)',
            '&:hover': {
              transform: 'translateY(-2px)',
              boxShadow: '0 6px 20px rgba(102, 126, 234, 0.4)',
            },
            transition: 'all 0.3s ease',
          }}
          aria-label={ariaLabel || text}
        >
          {text}
        </Button>
      )}
    </Box>
  );
};

export default PageHeader;