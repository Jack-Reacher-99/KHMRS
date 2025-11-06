import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  useTheme,
  alpha,
} from '@mui/material';
import { Warning, Delete } from '@mui/icons-material';

const ConfirmationDialog = ({
  open,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  message = 'Are you sure you want to proceed?',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  confirmColor = 'error',
  icon = <Warning />,
  loading = false,
}) => {
  const theme = useTheme();

  const handleConfirm = () => {
    onConfirm();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3,
          background: theme.palette.mode === 'dark'
            ? 'linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)'
            : 'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.9) 100%)',
          backdropFilter: 'blur(20px)',
          border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
          boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
        }
      }}
    >
      <DialogTitle sx={{
        fontWeight: 700,
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        color: confirmColor === 'error' ? theme.palette.error.main : theme.palette.primary.main
      }}>
        {icon}
        {title}
      </DialogTitle>
      <DialogContent>
        <Typography variant="body1" sx={{ mt: 1 }}>
          {message}
        </Typography>
      </DialogContent>
      <DialogActions sx={{ p: 3, pt: 0 }}>
        <Button
          onClick={onClose}
          disabled={loading}
          sx={{
            borderRadius: 2,
            px: 3,
            fontWeight: 600,
          }}
        >
          {cancelText}
        </Button>
        <Button
          onClick={handleConfirm}
          variant="contained"
          color={confirmColor}
          disabled={loading}
          startIcon={confirmColor === 'error' ? <Delete /> : null}
          sx={{
            borderRadius: 2,
            px: 3,
            fontWeight: 600,
            background: confirmColor === 'error'
              ? 'linear-gradient(135deg, #f44336 0%, #d32f2f 100%)'
              : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            boxShadow: confirmColor === 'error'
              ? '0 4px 15px rgba(244, 67, 54, 0.3)'
              : '0 4px 15px rgba(102, 126, 234, 0.3)',
            '&:hover': {
              background: confirmColor === 'error'
                ? 'linear-gradient(135deg, #d32f2f 0%, #b71c1c 100%)'
                : 'linear-gradient(135deg, #5a6fd8 0%, #6a4190 100%)',
              boxShadow: confirmColor === 'error'
                ? '0 6px 20px rgba(244, 67, 54, 0.4)'
                : '0 6px 20px rgba(102, 126, 234, 0.4)',
            },
          }}
        >
          {loading ? 'Processing...' : confirmText}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ConfirmationDialog;