import { useEffect, useState } from 'react';
import {
  Container,
  Typography,
  Paper,
  Box,
  Button,
  Alert,
  IconButton,
} from '@mui/material';
import { Add, Edit, Delete } from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import DataTable from './DataTable';
import EntityFormDialog from './EntityFormDialog';
import toast from 'react-hot-toast';

const EntityManagement = ({
  title,
  entityName,
  columns,
  formFields,
  actions,
  selector,
  initialFormData = {},
}) => {
  const dispatch = useDispatch();
  const { items: entities, loading, error } = useSelector(selector);
  const [open, setOpen] = useState(false);
  const [editingEntity, setEditingEntity] = useState(null);
  const [formData, setFormData] = useState(initialFormData);

  useEffect(() => {
    dispatch(actions.fetchAll());
  }, [dispatch, actions]);

  const handleOpen = (entity = null) => {
    if (entity) {
      setEditingEntity(entity);
      // Transform entity data to match form fields
      const transformedData = {};
      formFields.forEach(field => {
        if (entity[field.key] !== undefined) {
          transformedData[field.key] = entity[field.key];
        }
      });
      setFormData(transformedData);
    } else {
      setEditingEntity(null);
      setFormData(initialFormData);
    }
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setEditingEntity(null);
  };

  const handleSubmit = async (data) => {
    try {
      if (editingEntity) {
        await dispatch(actions.update({ id: editingEntity._id, data })).unwrap();
      } else {
        await dispatch(actions.create(data)).unwrap();
      }
      handleClose();
    } catch (error) {
      toast.error(error || `Failed to save ${entityName.toLowerCase()}`);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm(`Are you sure you want to delete this ${entityName.toLowerCase()}?`)) {
      try {
        await dispatch(actions.delete(id)).unwrap();
      } catch (error) {
        toast.error(error || `Failed to delete ${entityName.toLowerCase()}`);
      }
    }
  };

  // Add actions column to the table
  const tableColumns = [
    ...columns,
    {
      accessorKey: 'actions',
      header: 'Actions',
      size: 120,
      Cell: ({ cell }) => (
        <Box>
          <IconButton
            size="small"
            onClick={() => handleOpen(cell.row.original)}
            color="primary"
          >
            <Edit />
          </IconButton>
          <IconButton
            size="small"
            onClick={() => handleDelete(cell.row.original._id)}
            color="error"
          >
            <Delete />
          </IconButton>
        </Box>
      ),
    },
  ];

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h4" fontWeight={700}>
          {title}
        </Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => handleOpen()}
          sx={{ borderRadius: 2 }}
        >
          Add {entityName}
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Paper sx={{ p: 3 }}>
        <DataTable
          data={entities || []}
          columns={tableColumns}
          isLoading={loading}
          enableColumnFilters
          enablePagination
        />
      </Paper>

      <EntityFormDialog
        open={open}
        onClose={handleClose}
        onSubmit={handleSubmit}
        title={entityName}
        fields={formFields}
        initialData={formData}
        isEditing={!!editingEntity}
      />
    </Container>
  );
};

export default EntityManagement;