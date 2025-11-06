import { useCallback } from 'react';
import {
  Box,
  Grid,
  TextField,
  Button,
  InputAdornment
} from '@mui/material';
import { Search, Refresh } from '@mui/icons-material';

const SearchFilters = ({
  searchTerm,
  onSearchChange,
  onRefresh,
  placeholder = "Search...",
  refreshLabel = "Refresh",
  searchAriaLabel = "Search",
  refreshAriaLabel = "Refresh data",
  sx = {}
}) => {
  const handleSearchChange = useCallback((e) => {
    onSearchChange(e.target.value);
  }, [onSearchChange]);

  const handleRefresh = useCallback(() => {
    onRefresh();
  }, [onRefresh]);

  return (
    <Box sx={{ ...sx }}>
      <Grid container spacing={2} alignItems="center">
        <Grid item xs={12} md={8}>
          <TextField
            fullWidth
            size="small"
            placeholder={placeholder}
            sx={{ minWidth: '70vw' }}
            value={searchTerm}
            onChange={handleSearchChange}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search sx={{ color: 'text.secondary', fontSize: 18 }} />
                </InputAdornment>
              ),
            }}
            aria-label={searchAriaLabel}
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <Button
            fullWidth
            variant="text"
            startIcon={<Refresh />}
            onClick={handleRefresh}
            size="small"
            aria-label={refreshAriaLabel}
          >
            {refreshLabel}
          </Button>
        </Grid>
      </Grid>
    </Box>
  );
};

export default SearchFilters;