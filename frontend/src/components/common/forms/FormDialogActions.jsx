import { Button, Box, Divider } from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';

const FormDialogActions = ({
  onCancel,
  loading = false,
  submitSuccess = false,
  cancelText = 'Cancel',
  submitText = 'Save',
  submitIcon,
  disabled = false,
  sx = {},
  ...props
}) => {
  const theme = useTheme();

  return (
    <>
      <Divider sx={{ mb: 2 }} />
      <Box
        sx={{
          p: 3,
          pt: 0,
          gap: 2,
          display: 'flex',
          justifyContent: 'flex-end',
          ...sx,
        }}
        {...props}
      >
        <Button
          onClick={onCancel}
          disabled={loading}
          variant="outlined"
          sx={{
            borderRadius: 2,
            px: 3,
            py: 1.5,
            fontWeight: 600,
            border: `2px solid ${alpha(theme.palette.primary.main, 0.3)}`,
            color: theme.palette.primary.main,
            '&:hover': {
              border: `2px solid ${theme.palette.primary.main}`,
              background: alpha(theme.palette.primary.main, 0.05),
              transform: 'translateY(-1px)',
            },
            transition: 'all 0.3s ease',
          }}
        >
          {cancelText}
        </Button>
        <Button
          type="submit"
          variant="contained"
          startIcon={submitIcon}
          disabled={loading || submitSuccess || disabled}
          sx={{
            borderRadius: 2,
            px: 4,
            py: 1.5,
            fontWeight: 600,
            fontSize: '1rem',
            background: submitSuccess
              ? 'linear-gradient(135deg, #4caf50 0%, #388e3c 100%)'
              : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            boxShadow: '0 4px 15px rgba(102, 126, 234, 0.3)',
            '&:hover': {
              background: submitSuccess
                ? 'linear-gradient(135deg, #388e3c 0%, #2e7d32 100%)'
                : 'linear-gradient(135deg, #5a6fd8 0%, #6a4190 100%)',
              boxShadow: '0 6px 20px rgba(102, 126, 234, 0.4)',
              transform: 'translateY(-2px)',
            },
            '&:disabled': {
              background: theme.palette.action.disabledBackground,
              color: theme.palette.action.disabled,
            },
            transition: 'all 0.3s ease',
          }}
        >
          {loading ? 'Saving...' : submitSuccess ? 'Success!' : submitText}
        </Button>
      </Box>
    </>
  );
};

export default FormDialogActions;