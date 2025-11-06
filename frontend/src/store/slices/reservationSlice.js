import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { reservationService } from '../../services/reservationService';
import toast from 'react-hot-toast';

// Async thunks
export const fetchReservations = createAsyncThunk(
  'reservations/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      return await reservationService.getAllReservations();
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch reservations');
    }
  }
);

export const fetchReservationById = createAsyncThunk(
  'reservations/fetchById',
  async (id, { rejectWithValue }) => {
    try {
      return await reservationService.getReservationById(id);
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch reservation');
    }
  }
);

export const fetchReservationsByCustomerId = createAsyncThunk(
  'reservations/fetchByCustomerId',
  async (customerId, { rejectWithValue }) => {
    try {
      return await reservationService.getReservationsByCustomerId(customerId);
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch customer reservations');
    }
  }
);

export const fetchReservationsByUserId = createAsyncThunk(
  'reservations/fetchByUserId',
  async (userId, { rejectWithValue }) => {
    try {
      return await reservationService.getReservationsByUserId(userId);
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch user reservations');
    }
  }
);

export const fetchReservationsByStatus = createAsyncThunk(
  'reservations/fetchByStatus',
  async (status, { rejectWithValue }) => {
    try {
      return await reservationService.getReservationsByStatus(status);
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch reservations by status');
    }
  }
);

export const createReservation = createAsyncThunk(
  'reservations/create',
  async (data, { rejectWithValue }) => {
    try {
      const result = await reservationService.createReservation(data);
      toast.success('Reservation created successfully');
      return result;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create reservation');
      return rejectWithValue(error.response?.data?.message || 'Failed to create reservation');
    }
  }
);

export const updateReservation = createAsyncThunk(
  'reservations/update',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const result = await reservationService.updateReservation(id, data);
      toast.success('Reservation updated successfully');
      return result;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update reservation');
      return rejectWithValue(error.response?.data?.message || 'Failed to update reservation');
    }
  }
);

export const deleteReservation = createAsyncThunk(
  'reservations/delete',
  async (id, { rejectWithValue }) => {
    try {
      await reservationService.deleteReservation(id);
      toast.success('Reservation deleted successfully');
      return id;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete reservation');
      return rejectWithValue(error.response?.data?.message || 'Failed to delete reservation');
    }
  }
);

export const checkInReservation = createAsyncThunk(
  'reservations/checkIn',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const result = await reservationService.checkIn(id, data);
      toast.success('Check-in completed successfully');
      return result;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to check in');
      return rejectWithValue(error.response?.data?.message || 'Failed to check in');
    }
  }
);

export const checkOutReservation = createAsyncThunk(
  'reservations/checkOut',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const result = await reservationService.checkOut(id, data);
      toast.success('Check-out completed successfully');
      return result;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to check out');
      return rejectWithValue(error.response?.data?.message || 'Failed to check out');
    }
  }
);

export const extendReservation = createAsyncThunk(
  'reservations/extend',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const result = await reservationService.extendReservation(id, data);
      toast.success('Reservation extended successfully');
      return result;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to extend reservation');
      return rejectWithValue(error.response?.data?.message || 'Failed to extend reservation');
    }
  }
);

// Slice
const reservationSlice = createSlice({
  name: 'reservations',
  initialState: {
    items: [],
    selectedReservation: null,
    loading: false,
    error: null,
  },
  reducers: {
    clearSelectedReservation: (state) => {
      state.selectedReservation = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch all
      .addCase(fetchReservations.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchReservations.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchReservations.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch by ID
      .addCase(fetchReservationById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchReservationById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedReservation = action.payload;
      })
      .addCase(fetchReservationById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch by customer ID
      .addCase(fetchReservationsByCustomerId.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      // Fetch by user ID
      .addCase(fetchReservationsByUserId.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      // Fetch by status
      .addCase(fetchReservationsByStatus.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      // Create
      .addCase(createReservation.fulfilled, (state, action) => {
        if (Array.isArray(state.items)) {
          state.items.push(action.payload);
        } else {
          state.items = [action.payload];
        }
      })
      // Update
      .addCase(updateReservation.fulfilled, (state, action) => {
        const index = state.items.findIndex(item => item._id === action.payload._id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
        if (state.selectedReservation?._id === action.payload._id) {
          state.selectedReservation = action.payload;
        }
      })
      // Delete
      .addCase(deleteReservation.fulfilled, (state, action) => {
        state.items = state.items.filter(item => item._id !== action.payload);
      })
      // Check-in
      .addCase(checkInReservation.fulfilled, (state, action) => {
        const index = state.items.findIndex(item => item._id === action.payload._id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
      })
      // Check-out
      .addCase(checkOutReservation.fulfilled, (state, action) => {
        const index = state.items.findIndex(item => item._id === action.payload._id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
      })
      // Extend
      .addCase(extendReservation.fulfilled, (state, action) => {
        const index = state.items.findIndex(item => item._id === action.payload._id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
      });
  },
});

export const { clearSelectedReservation, clearError } = reservationSlice.actions;
export default reservationSlice.reducer;
