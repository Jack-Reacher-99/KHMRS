export const getAdminTableStyles = (theme) => ({
  tablePaper: {
    borderRadius: 2,
    boxShadow: 'none', // remove any shadows
    maxHeight: '590px',
    height: '590px',
    display: 'flex',
    flexDirection: 'column',
    border: '1px solid', // optional border
    borderColor: 'rgba(255,255,255,0.2)',
    backgroundColor: theme.palette.background.paper, // full background
    overflow: 'hidden',
  },
  tableContainer: {
    flex: 1,
    overflowY: 'auto',
    backgroundColor: theme.palette.background.paper, 
    '&::-webkit-scrollbar': { width: '6px' },
    '&::-webkit-scrollbar-thumb': {
      backgroundColor: theme.palette.divider,
      borderRadius: '3px',
    },
    '&::-webkit-scrollbar-track': {
      backgroundColor: theme.palette.background.paper, // match background
    },
  },
  stickyHeader: {
    position: 'sticky',
    top: 0,
    zIndex: 2,
    backgroundColor: theme.palette.background.paper,
    color: theme.palette.text.secondary, // text.secondary color
    borderTop: `1px solid ${theme.palette.divider}`, // optional top border
    '& .MuiTableCell-head': {
      color: theme.palette.text.secondary, // ensure header text is secondary
      fontWeight: 600,
      backgroundColor: theme.palette.background.paper, // no additional background
    },
  },
  tableRow: {
    backgroundColor: theme.palette.background.paper,
    '&:hover': {
      backgroundColor: theme.palette.action.hover,
    },
  },
  tableFooter: {
    backgroundColor: theme.palette.background.paper, // match rows
    borderTop: `1px solid ${theme.palette.divider}`,
    padding: theme.spacing(1.5, 2),
    '& .MuiTablePagination-root': {
      backgroundColor: theme.palette.background.paper, // pagination bg
      '& .MuiIconButton-root': {
        color: theme.palette.text.primary, // arrows
      },
      '& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows': {
        color: theme.palette.text.primary, // text
      },
    },
  },
  noData: {
    padding: theme.spacing(2),
    textAlign: 'center',
    color: theme.palette.text.secondary,
  },
});