import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { travelCompanyService } from '../../services/travelCompanyService';
import toast from 'react-hot-toast';

export const fetchTravelCompanies = createAsyncThunk(
  'travelCompanies/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      return await travelCompanyService.getAllTravelCompanies();
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch travel companies');
    }
  }
);

export const fetchTravelCompanyById = createAsyncThunk(
  'travelCompanies/fetchById',
  async (id, { rejectWithValue }) => {
    try {
      return await travelCompanyService.getTravelCompanyById(id);
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch travel company');
    }
  }
);

export const createTravelCompany = createAsyncThunk(
  'travelCompanies/create',
  async (data, { rejectWithValue }) => {
    try {
      const result = await travelCompanyService.createTravelCompany(data);
      toast.success('Travel company created successfully');
      return result;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create travel company');
      return rejectWithValue(error.response?.data?.message);
    }
  }
);

export const updateTravelCompany = createAsyncThunk(
  'travelCompanies/update',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const result = await travelCompanyService.updateTravelCompany(id, data);
      toast.success('Travel company updated successfully');
      return result;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update travel company');
      return rejectWithValue(error.response?.data?.message);
    }
  }
);

export const deleteTravelCompany = createAsyncThunk(
  'travelCompanies/delete',
  async (id, { rejectWithValue }) => {
    try {
      await travelCompanyService.deleteTravelCompany(id);
      toast.success('Travel company deleted successfully');
      return id;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete travel company');
      return rejectWithValue(error.response?.data?.message);
    }
  }
);

const travelCompanySlice = createSlice({
  name: 'travelCompanies',
  initialState: {
    items: [],
    selectedTravelCompany: null,
    loading: false,
    error: null,
  },
  reducers: {
    clearSelectedTravelCompany: (state) => {
      state.selectedTravelCompany = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTravelCompanies.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTravelCompanies.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchTravelCompanies.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchTravelCompanyById.fulfilled, (state, action) => {
        state.selectedTravelCompany = action.payload;
      })
      .addCase(createTravelCompany.fulfilled, (state, action) => {
        state.items.push(action.payload);
      })
      .addCase(updateTravelCompany.fulfilled, (state, action) => {
        const index = state.items.findIndex(item => item._id === action.payload._id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
      })
      .addCase(deleteTravelCompany.fulfilled, (state, action) => {
        state.items = state.items.filter(item => item._id !== action.payload);
      });
  },
});

export const { clearSelectedTravelCompany, clearError } = travelCompanySlice.actions;
export default travelCompanySlice.reducer;