import { Box, Alert } from '@mui/material';
import { CheckCircle, Error } from '@mui/icons-material';

const FormDialogAlerts = ({
  submitSuccess = false,
  submitError = '',
  successMessage = 'Operation completed successfully!',
  errorMessage = '',
  sx = {},
  ...props
}) => {
  return (
    <>
      {submitSuccess && (
        <Box sx={{ mx: 3, mt: 2, ...sx }} {...props}>
          <Alert
            severity="success"
            icon={<CheckCircle />}
            sx={{
              borderRadius: 2,
              '& .MuiAlert-message': {
                fontWeight: 600,
              }
            }}
          >
            {successMessage}
          </Alert>
        </Box>
      )}

      {submitError && (
        <Box sx={{ mx: 3, mt: 2, ...sx }} {...props}>
          <Alert
            severity="error"
            icon={<Error />}
            sx={{
              borderRadius: 2,
              '& .MuiAlert-message': {
                fontWeight: 600,
              }
            }}
          >
            {errorMessage || submitError}
          </Alert>
        </Box>
      )}
    </>
  );
};

export default FormDialogAlerts;