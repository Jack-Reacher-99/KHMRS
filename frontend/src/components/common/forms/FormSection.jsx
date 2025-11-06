import { useState } from 'react';
import {
  Card,
  CardContent,
  Box,
  Typography,
  IconButton,
  Collapse,
} from '@mui/material';
import { ExpandMore, ExpandLess } from '@mui/icons-material';
import { useTheme, alpha } from '@mui/material/styles';

const FormSection = ({
  title,
  icon: Icon,
  color = 'primary',
  children,
  defaultExpanded = true,
  sx = {},
}) => {
  const theme = useTheme();
  const [expanded, setExpanded] = useState(defaultExpanded);

  const toggleExpanded = () => {
    setExpanded(!expanded);
  };

  return (
    <Card
      sx={{
        background: `linear-gradient(135deg, ${alpha(theme.palette[color].main, 0.08)} 0%, ${alpha(theme.palette[color].main, 0.04)} 100%)`,
        backdropFilter: 'blur(10px)',
        border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
        borderRadius: 2,
        ...sx,
      }}
    >
      <CardContent sx={{ p: 2 }}>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            mb: expanded ? 2 : 0,
            cursor: 'pointer'
          }}
          onClick={toggleExpanded}
          role="button"
          tabIndex={0}
          aria-expanded={expanded}
          aria-controls={`${title.toLowerCase().replace(/\s+/g, '-')}-section`}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              toggleExpanded();
            }
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {Icon && <Icon sx={{ color: `${color}.main` }} />}
            <Typography variant="h6" fontWeight={600} sx={{ fontSize: '1.125rem' }}>
              {title}
            </Typography>
          </Box>
          <IconButton size="small" aria-label={expanded ? `Collapse ${title} section` : `Expand ${title} section`}>
            {expanded ? <ExpandLess /> : <ExpandMore />}
          </IconButton>
        </Box>
        <Collapse in={expanded} id={`${title.toLowerCase().replace(/\s+/g, '-')}-section`}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, p: 2 }}>
            {children}
          </Box>
        </Collapse>
      </CardContent>
    </Card>
  );
};

export default FormSection;