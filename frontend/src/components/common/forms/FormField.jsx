import { TextField } from '@mui/material';
import { useTheme, alpha } from '@mui/material/styles';

const FormField = ({
  label,
  value,
  onChange,
  error,
  helperText,
  required = false,
  disabled = false,
  type = 'text',
  multiline = false,
  rows,
  placeholder,
  InputProps = {},
  startAdornment,
  endAdornment,
  fullWidth = true,
  sx = {},
  ...props
}) => {
  const theme = useTheme();

  const defaultInputProps = {
    ...InputProps,
  };

  if (startAdornment) {
    defaultInputProps.startAdornment = startAdornment;
  }

  if (endAdornment) {
    defaultInputProps.endAdornment = endAdornment;
  }

  return (
    <TextField
      fullWidth={fullWidth}
      label={label}
      type={type}
      value={value}
      onChange={onChange}
      error={!!error}
      helperText={error || helperText}
      required={required}
      disabled={disabled}
      multiline={multiline}
      rows={rows}
      placeholder={placeholder}
      InputProps={defaultInputProps}
      InputLabelProps={type === 'date' ? { shrink: true } : undefined}
      sx={{
        '& .MuiOutlinedInput-root': {
          borderRadius: 2,
          background: alpha(theme.palette.background.paper, 0.8),
          transition: 'all 0.3s ease',
          '&:hover': {
            background: alpha(theme.palette.background.paper, 0.9),
            '& .MuiOutlinedInput-notchedOutline': {
              borderColor: theme.palette.primary.main,
            }
          },
          '&.Mui-focused': {
            background: alpha(theme.palette.background.paper, 0.9),
            boxShadow: `0 0 0 2px ${alpha(theme.palette.primary.main, 0.2)}`,
          }
        },
        ...sx,
      }}
      {...props}
    />
  );
};

export default FormField;