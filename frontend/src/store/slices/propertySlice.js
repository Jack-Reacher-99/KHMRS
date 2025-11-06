import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { propertyService } from '../../services/propertyService';
import toast from 'react-hot-toast';

export const fetchProperties = createAsyncThunk(
  'properties/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      return await propertyService.getAllProperties();
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch properties');
    }
  }
);

export const fetchPropertyById = createAsyncThunk(
  'properties/fetchById',
  async (id, { rejectWithValue }) => {
    try {
      return await propertyService.getPropertyById(id);
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch property');
    }
  }
);

export const createProperty = createAsyncThunk(
  'properties/create',
  async (data, { rejectWithValue }) => {
    try {
      const result = await propertyService.createProperty(data);
      toast.success('Property created successfully');
      return result;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create property');
      return rejectWithValue(error.response?.data?.message);
    }
  }
);

export const updateProperty = createAsyncThunk(
  'properties/update',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const result = await propertyService.updateProperty(id, data);
      toast.success('Property updated successfully');
      return result;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update property');
      return rejectWithValue(error.response?.data?.message);
    }
  }
);

export const deleteProperty = createAsyncThunk(
  'properties/delete',
  async (id, { rejectWithValue }) => {
    try {
      await propertyService.deleteProperty(id);
      toast.success('Property deleted successfully');
      return id;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete property');
      return rejectWithValue(error.response?.data?.message);
    }
  }
);

const propertySlice = createSlice({
  name: 'properties',
  initialState: {
    items: [],
    selectedProperty: null,
    loading: false,
    error: null,
  },
  reducers: {
    clearSelectedProperty: (state) => {
      state.selectedProperty = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProperties.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProperties.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchProperties.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchPropertyById.fulfilled, (state, action) => {
        state.selectedProperty = action.payload;
      })
      .addCase(createProperty.fulfilled, (state, action) => {
        state.items.push(action.payload);
      })
      .addCase(updateProperty.fulfilled, (state, action) => {
        const index = state.items.findIndex(item => item._id === action.payload._id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
      })
      .addCase(deleteProperty.fulfilled, (state, action) => {
        state.items = state.items.filter(item => item._id !== action.payload);
      });
  },
});

export const { clearSelectedProperty, clearError } = propertySlice.actions;
export default propertySlice.reducer;
