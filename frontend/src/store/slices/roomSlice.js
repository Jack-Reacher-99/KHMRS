import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { roomService } from '../../services/roomService';
import toast from 'react-hot-toast';

// Async thunks
export const fetchRooms = createAsyncThunk(
  'rooms/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      return await roomService.getAllRooms();
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch rooms');
    }
  }
);

export const fetchRoomById = createAsyncThunk(
  'rooms/fetchById',
  async (id, { rejectWithValue }) => {
    try {
      return await roomService.getRoomById(id);
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch room');
    }
  }
);

export const fetchRoomsByType = createAsyncThunk(
  'rooms/fetchByType',
  async (type, { rejectWithValue }) => {
    try {
      return await roomService.getRoomsByType(type);
    } catch (error) {
      return rejectWithValue(error.response?.data?.message);
    }
  }
);

export const fetchRoomsByAvailability = createAsyncThunk(
  'rooms/fetchByAvailability',
  async (available, { rejectWithValue }) => {
    try {
      return await roomService.getRoomsByAvailability(available);
    } catch (error) {
      return rejectWithValue(error.response?.data?.message);
    }
  }
);

export const createRoom = createAsyncThunk(
  'rooms/create',
  async (data, { rejectWithValue }) => {
    try {
      const result = await roomService.createRoom(data);
      toast.success('Room created successfully');
      return result;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create room');
      return rejectWithValue(error.response?.data?.message);
    }
  }
);

export const updateRoom = createAsyncThunk(
  'rooms/update',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const result = await roomService.updateRoom(id, data);
      toast.success('Room updated successfully');
      return result;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update room');
      return rejectWithValue(error.response?.data?.message);
    }
  }
);

export const deleteRoom = createAsyncThunk(
  'rooms/delete',
  async (id, { rejectWithValue }) => {
    try {
      await roomService.deleteRoom(id);
      toast.success('Room deleted successfully');
      return id;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete room');
      return rejectWithValue(error.response?.data?.message);
    }
  }
);

const roomSlice = createSlice({
  name: 'rooms',
  initialState: {
    items: [],
    selectedRoom: null,
    loading: false,
    error: null,
  },
  reducers: {
    clearSelectedRoom: (state) => {
      state.selectedRoom = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchRooms.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRooms.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchRooms.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchRoomById.fulfilled, (state, action) => {
        state.selectedRoom = action.payload;
      })
      .addCase(fetchRoomsByType.fulfilled, (state, action) => {
        state.items = action.payload;
      })
      .addCase(fetchRoomsByAvailability.fulfilled, (state, action) => {
        state.items = action.payload;
      })
      .addCase(createRoom.fulfilled, (state, action) => {
        state.items.push(action.payload);
      })
      .addCase(updateRoom.fulfilled, (state, action) => {
        const index = state.items.findIndex(item => item._id === action.payload._id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
      })
      .addCase(deleteRoom.fulfilled, (state, action) => {
        state.items = state.items.filter(item => item._id !== action.payload);
      });
  },
});

export const { clearSelectedRoom, clearError } = roomSlice.actions;
export default roomSlice.reducer;
