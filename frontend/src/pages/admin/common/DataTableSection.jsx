import { Box } from '@mui/material';
import DataTable from '../../../components/common/DataTable';

const DataTableSection = ({
  data,
  columns,
  isLoading = false,
  error = null,
  emptyMessage = "No data found",
  enableColumnFilters = false,
  enablePagination = true,
  enableSorting = true,
  enableVirtualization = false,
  virtualHeight = 500,
  muiTableContainerProps = {},
  muiTableHeadCellProps = {},
  muiTableBodyCellProps = {},
  sx = {}
}) => {
  return (
    <Box sx={{
      borderRadius: 2,
      overflow: 'hidden',
      backgroundColor: 'background.paper',
      ...sx
    }}>
      <DataTable
        data={data}
        columns={columns}
        isLoading={isLoading}
        error={error}
        enableTopToolbar={false}
        emptyMessage={emptyMessage}
        enableColumnFilters={enableColumnFilters}
        enablePagination={enablePagination}
        enableSorting={enableSorting} 
        enableVirtualization={enableVirtualization}
        virtualHeight={virtualHeight}
        muiTableContainerProps={{
          sx: {
            maxHeight: virtualHeight,
            ...muiTableContainerProps.sx
          },
          ...muiTableContainerProps
        }}
        muiTableHeadCellProps={{
          sx: { fontSize: '0.875rem', py: 1, ...muiTableHeadCellProps.sx },
          ...muiTableHeadCellProps
        }}
        muiTableBodyCellProps={{
          sx: { fontSize: '0.875rem', py: 1, ...muiTableBodyCellProps.sx },
          ...muiTableBodyCellProps
        }}
      />
    </Box>
  );
};

export default DataTableSection;