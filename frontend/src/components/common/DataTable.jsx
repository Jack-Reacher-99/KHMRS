import { useMemo } from 'react';
import { MaterialReactTable } from 'material-react-table';
import { Box, useTheme, CircularProgress, Typography, Alert } from '@mui/material';

const DataTable = ({
  data = [],
  columns = [],
  enablePagination = true,
  enableSorting = true,
  enableColumnFilters = true,
  enableGlobalFilter = true,
  enableRowActions = false,
  renderRowActions,
  onRowClick,
  isLoading = false,
  enableVirtualization = false,
  virtualHeight = 400,
  error = null,
  emptyMessage = 'No data available',
  ...props
}) => {
  const theme = useTheme();

  const tableColumns = useMemo(() => columns, [columns]);
  const tableData = useMemo(() => data, [data]);


  // Loading state component
  const LoadingComponent = () => (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4 }}>
      <CircularProgress size={40} />
      <Typography variant="body2" sx={{ ml: 2 }}>Loading data...</Typography>
    </Box>
  );

  // Error state component
  const ErrorComponent = () => (
    <Alert severity="error" sx={{ m: 2 }}>
      {error || 'An error occurred while loading data'}
    </Alert>
  );

  // Empty state component
  const EmptyComponent = () => (
    <Box sx={{ textAlign: 'center', py: 4 }}>
      <Typography variant="body2" color="text.secondary">
        {emptyMessage}
      </Typography>
    </Box>
  );

  return (
    <Box sx={{ width: '100%', position: 'relative' }}>
      {isLoading && <LoadingComponent />}
      {error && <ErrorComponent />}
      {!isLoading && !error && tableData.length === 0 && <EmptyComponent />}

      <MaterialReactTable
        columns={tableColumns}
        data={tableData || []}
        enablePagination={enablePagination && !enableVirtualization}
        enableSorting={enableSorting}
        enableColumnFilters={enableColumnFilters}
        enableGlobalFilter={enableGlobalFilter}
        enableRowActions={enableRowActions}
        renderRowActions={renderRowActions}
        muiTableBodyRowProps={onRowClick ? ({ row }) => ({
          onClick: () => onRowClick(row.original),
          sx: {
            cursor: 'pointer',
            '&:hover': { bgcolor: theme.palette.action.hover },
            '&:focus': {
              outline: `2px solid ${theme.palette.primary.main}`,
              outlineOffset: -2,
            }
          },
          tabIndex: 0,
          role: 'button',
          'aria-label': `Select row ${row.index + 1}`
        }) : undefined}
        muiTablePaperProps={{
          elevation: 0,
          sx: {
            border: `1px solid ${theme.palette.divider}`,
            borderRadius: 2,
            overflow: enableVirtualization ? 'hidden' : 'auto'
          }
        }}
        muiTableProps={{
          sx: {
            tableLayout: 'fixed',
            ...(enableVirtualization && {
              height: virtualHeight,
              overflow: 'auto',
              '&::-webkit-scrollbar': {
                width: '8px',
                height: '8px',
              },
              '&::-webkit-scrollbar-track': {
                backgroundColor: theme.palette.action.hover,
                borderRadius: '4px',
              },
              '&::-webkit-scrollbar-thumb': {
                backgroundColor: theme.palette.action.selected,
                borderRadius: '4px',
                '&:hover': {
                  backgroundColor: theme.palette.action.focus,
                },
              },
            })
          },
        }}
        state={{ isLoading }}
        initialState={{
          pagination: { pageSize: 10, pageIndex: 0 },
          density: 'comfortable'
        }}
        muiTableHeadCellProps={{
          sx: {
            fontWeight: 600,
            fontSize: '0.875rem',
            bgcolor: theme.palette.background.default,
            borderBottom: `2px solid ${theme.palette.divider}`,
          }
        }}
        muiTableBodyCellProps={{
          sx: {
            fontSize: '0.875rem',
            borderBottom: `1px solid ${theme.palette.divider}`,
          }
        }}
        {...props}
      />
    </Box>
  );
};

export default DataTable;
