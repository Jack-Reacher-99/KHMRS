import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { notificationService } from '../../services/notificationService';
import toast from 'react-hot-toast';

// Async thunks
export const fetchNotifications = createAsyncThunk(
  'notifications/fetchAll',
  async (params = {}, { rejectWithValue }) => {
    try {
      return await notificationService.getNotifications(params);
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch notifications');
    }
  }
);

export const fetchUnreadCount = createAsyncThunk(
  'notifications/fetchUnreadCount',
  async (_, { rejectWithValue }) => {
    try {
      return await notificationService.getUnreadCount();
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch unread count');
    }
  }
);

export const markAsRead = createAsyncThunk(
  'notifications/markAsRead',
  async (id, { rejectWithValue }) => {
    try {
      const result = await notificationService.markAsRead(id);
      toast.success('Notification marked as read');
      return { id, ...result };
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to mark as read');
      return rejectWithValue(error.response?.data?.message || 'Failed to mark as read');
    }
  }
);

export const markBulkAsRead = createAsyncThunk(
  'notifications/markBulkAsRead',
  async (notificationIds, { rejectWithValue }) => {
    try {
      const result = await notificationService.markBulkAsRead(notificationIds);
      toast.success(`${notificationIds.length} notifications marked as read`);
      return { notificationIds, ...result };
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to mark notifications as read');
      return rejectWithValue(error.response?.data?.message || 'Failed to mark notifications as read');
    }
  }
);

export const deleteNotification = createAsyncThunk(
  'notifications/delete',
  async (id, { rejectWithValue }) => {
    try {
      await notificationService.deleteNotification(id);
      toast.success('Notification deleted');
      return id;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete notification');
      return rejectWithValue(error.response?.data?.message || 'Failed to delete notification');
    }
  }
);

export const createNotification = createAsyncThunk(
  'notifications/create',
  async (data, { rejectWithValue }) => {
    try {
      const result = await notificationService.createNotification(data);
      toast.success('Notification created successfully');
      return result;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create notification');
      return rejectWithValue(error.response?.data?.message || 'Failed to create notification');
    }
  }
);

// Slice
const notificationSlice = createSlice({
  name: 'notifications',
  initialState: {
    items: [],
    unreadCount: 0,
    loading: false,
    error: null,
    pagination: {
      page: 1,
      limit: 20,
      total: 0,
      pages: 0
    }
  },
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    addRealTimeNotification: (state, action) => {
      const notification = action.payload;
      state.items.unshift(notification);
      if (!notification.isRead) {
        state.unreadCount += 1;
      }
    },
    updateUnreadCount: (state, action) => {
      state.unreadCount = action.payload;
    },
    resetNotifications: (state) => {
      state.items = [];
      state.unreadCount = 0;
      state.pagination = {
        page: 1,
        limit: 20,
        total: 0,
        pages: 0
      };
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch notifications
      .addCase(fetchNotifications.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.data || [];
        state.pagination = action.payload.pagination || state.pagination;
        state.unreadCount = action.payload.unreadCount || state.unreadCount;
      })
      .addCase(fetchNotifications.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch unread count
      .addCase(fetchUnreadCount.fulfilled, (state, action) => {
        state.unreadCount = action.payload.data.unreadCount;
      })
      // Mark as read
      .addCase(markAsRead.fulfilled, (state, action) => {
        const notification = state.items.find(item => item._id === action.payload.id);
        if (notification && !notification.isRead) {
          notification.isRead = true;
          state.unreadCount = Math.max(0, state.unreadCount - 1);
        }
      })
      // Mark bulk as read
      .addCase(markBulkAsRead.fulfilled, (state, action) => {
        const { notificationIds } = action.payload;
        let readCount = 0;
        state.items.forEach(item => {
          if (notificationIds.includes(item._id) && !item.isRead) {
            item.isRead = true;
            readCount += 1;
          }
        });
        state.unreadCount = Math.max(0, state.unreadCount - readCount);
      })
      // Delete notification
      .addCase(deleteNotification.fulfilled, (state, action) => {
        const id = action.payload;
        const notification = state.items.find(item => item._id === id);
        if (notification && !notification.isRead) {
          state.unreadCount = Math.max(0, state.unreadCount - 1);
        }
        state.items = state.items.filter(item => item._id !== id);
        state.pagination.total = Math.max(0, state.pagination.total - 1);
      })
      // Create notification
      .addCase(createNotification.fulfilled, (state, action) => {
        state.items.unshift(action.payload.data);
        if (!action.payload.data.isRead) {
          state.unreadCount += 1;
        }
      });
  },
});

export const {
  clearError,
  addRealTimeNotification,
  updateUnreadCount,
  resetNotifications
} = notificationSlice.actions;

export default notificationSlice.reducer;