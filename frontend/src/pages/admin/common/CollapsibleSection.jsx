import { useState, useCallback } from 'react';
import {
  Box,
  Typography,
  IconButton,
  Collapse,
  Card,
  CardContent,
  useTheme,
  alpha
} from '@mui/material';
import { ExpandMore, ExpandLess } from '@mui/icons-material';

const CollapsibleSection = ({
  title,
  children,
  defaultExpanded = true,
  variant = 'primary', // primary, secondary, info, success, warning, error
  sx = {},
  titleSx = {},
  contentSx = {}
}) => {
  const theme = useTheme();
  const [expanded, setExpanded] = useState(defaultExpanded);

  const toggleExpanded = useCallback(() => {
    setExpanded(prev => !prev);
  }, []);

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggleExpanded();
    }
  }, [toggleExpanded]);

  const variantStyles = {
    primary: {
      background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.08)} 0%, ${alpha(theme.palette.primary.main, 0.04)} 100%)`
    },
    secondary: {
      background: `linear-gradient(135deg, ${alpha(theme.palette.secondary.main, 0.08)} 0%, ${alpha(theme.palette.secondary.main, 0.04)} 100%)`
    },
    info: {
      background: `linear-gradient(135deg, ${alpha(theme.palette.info.main, 0.08)} 0%, ${alpha(theme.palette.info.main, 0.04)} 100%)`
    },
    success: {
      background: `linear-gradient(135deg, ${alpha(theme.palette.success.main, 0.08)} 0%, ${alpha(theme.palette.success.main, 0.04)} 100%)`
    },
    warning: {
      background: `linear-gradient(135deg, ${alpha(theme.palette.warning.main, 0.08)} 0%, ${alpha(theme.palette.warning.main, 0.04)} 100%)`
    },
    error: {
      background: `linear-gradient(135deg, ${alpha(theme.palette.error.main, 0.08)} 0%, ${alpha(theme.palette.error.main, 0.04)} 100%)`
    }
  };

  return (
    <Card
      sx={{
        mb: 3,
        backdropFilter: 'blur(10px)',
        border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
        borderRadius: 2,
        ...variantStyles[variant],
        ...sx
      }}
    >
      <CardContent sx={{ p: 2 }}>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            mb: expanded ? 2 : 0,
            cursor: 'pointer',
            ...titleSx
          }}
          onClick={toggleExpanded}
          role="button"
          tabIndex={0}
          aria-expanded={expanded}
          aria-controls={`${title.toLowerCase().replace(/\s+/g, '-')}-section`}
          onKeyDown={handleKeyDown}
        >
          <Typography variant="h6" fontWeight={600} sx={{ fontSize: '1.125rem' }}>
            {title}
          </Typography>
          <IconButton
            size="small"
            aria-label={expanded ? `Collapse ${title} section` : `Expand ${title} section`}
          >
            {expanded ? <ExpandLess /> : <ExpandMore />}
          </IconButton>
        </Box>
        <Collapse
          in={expanded}
          id={`${title.toLowerCase().replace(/\s+/g, '-')}-section`}
        >
          <Box sx={{ ...contentSx }}>
            {children}
          </Box>
        </Collapse>
      </CardContent>
    </Card>
  );
};

export default CollapsibleSection;