import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  Box,
} from '@mui/material';

const EntityFormDialog = ({
  open,
  onClose,
  onSubmit,
  title,
  fields,
  initialData = {},
  isEditing = false,
}) => {
  const [formData, setFormData] = useState(initialData);

  useEffect(() => {
    setFormData(initialData);
  }, [initialData]);

  const handleChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const renderField = (field) => {
    const { key, label, type = 'text', required = false, options = [], ...props } = field;

    switch (type) {
      case 'select':
        return (
          <Grid item xs={12} sm={6} key={key}>
            <FormControl fullWidth required={required}>
              <InputLabel>{label}</InputLabel>
              <Select
                value={formData[key] || ''}
                onChange={(e) => handleChange(key, e.target.value)}
                label={label}
                {...props}
              >
                {options.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
        );

      case 'switch':
        return (
          <Grid item xs={12} sm={6} key={key}>
            <FormControlLabel
              control={
                <Switch
                  checked={formData[key] || false}
                  onChange={(e) => handleChange(key, e.target.checked)}
                  {...props}
                />
              }
              label={label}
            />
          </Grid>
        );

      case 'textarea':
        return (
          <Grid item xs={12} key={key}>
            <TextField
              fullWidth
              label={label}
              multiline
              rows={3}
              value={formData[key] || ''}
              onChange={(e) => handleChange(key, e.target.value)}
              required={required}
              {...props}
            />
          </Grid>
        );

      default:
        return (
          <Grid item xs={12} sm={6} key={key}>
            <TextField
              fullWidth
              label={label}
              type={type}
              value={formData[key] || ''}
              onChange={(e) => handleChange(key, e.target.value)}
              required={required}
              {...props}
            />
          </Grid>
        );
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>
          {isEditing ? `Edit ${title}` : `Add New ${title}`}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={3} sx={{ mt: 1 }}>
            {fields.map(renderField)}
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="contained">
            {isEditing ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default EntityFormDialog;