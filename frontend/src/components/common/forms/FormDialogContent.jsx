import { DialogContent, Box } from '@mui/material';

const FormDialogContent = ({
  children,
  sx = {},
  ...props
}) => {
  return (
    <DialogContent sx={{ py: 3, ...sx }} {...props}>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {children}
      </Box>
    </DialogContent>
  );
};

export default FormDialogContent;