import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { paymentService } from '../../services/paymentService';
import toast from 'react-hot-toast';

export const fetchPayments = createAsyncThunk(
  'payments/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      return await paymentService.getAllPayments();
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch payments');
    }
  }
);

export const fetchPaymentsByReservationId = createAsyncThunk(
  'payments/fetchByReservationId',
  async (reservationId, { rejectWithValue }) => {
    try {
      return await paymentService.getPaymentsByReservationId(reservationId);
    } catch (error) {
      return rejectWithValue(error.response?.data?.message);
    }
  }
);

export const createPayment = createAsyncThunk(
  'payments/create',
  async (data, { rejectWithValue }) => {
    try {
      const result = await paymentService.createPayment(data);
      toast.success('Payment processed successfully');
      return result;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Payment failed');
      return rejectWithValue(error.response?.data?.message);
    }
  }
);

export const authorizePayment = createAsyncThunk(
  'payments/authorize',
  async (data, { rejectWithValue }) => {
    try {
      const result = await paymentService.authorizePayment(data);
      toast.success('Payment authorized successfully');
      return result;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Payment authorization failed');
      return rejectWithValue(error.response?.data?.message);
    }
  }
);

export const capturePayment = createAsyncThunk(
  'payments/capture',
  async (id, { rejectWithValue }) => {
    try {
      const result = await paymentService.capturePayment(id);
      toast.success('Payment captured successfully');
      return result;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Payment capture failed');
      return rejectWithValue(error.response?.data?.message);
    }
  }
);

export const refundPayment = createAsyncThunk(
  'payments/refund',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const result = await paymentService.refundPayment(id, data);
      toast.success('Payment refunded successfully');
      return result;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Refund failed');
      return rejectWithValue(error.response?.data?.message);
    }
  }
);

const paymentSlice = createSlice({
  name: 'payments',
  initialState: {
    items: [],
    loading: false,
    error: null,
  },
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPayments.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPayments.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchPayments.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchPaymentsByReservationId.fulfilled, (state, action) => {
        state.items = action.payload;
      })
      .addCase(createPayment.fulfilled, (state, action) => {
        state.items.push(action.payload);
      })
      .addCase(capturePayment.fulfilled, (state, action) => {
        const index = state.items.findIndex(item => item._id === action.payload._id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
      })
      .addCase(refundPayment.fulfilled, (state, action) => {
        const index = state.items.findIndex(item => item._id === action.payload._id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
      });
  },
});

export const { clearError } = paymentSlice.actions;
export default paymentSlice.reducer;
