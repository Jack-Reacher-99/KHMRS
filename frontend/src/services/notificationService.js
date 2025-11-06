import api from './api';

const BASE_URL = '/notifications';

export const notificationService = {
  // Get notifications for authenticated user
  getNotifications: async (params = {}) => {
    const response = await api.get(BASE_URL, { params });
    return response.data;
  },

  // Get unread count
  getUnreadCount: async () => {
    const response = await api.get(`${BASE_URL}/unread-count`);
    return response.data;
  },

  // Create notification (admin only)
  createNotification: async (data) => {
    const response = await api.post(BASE_URL, data);
    return response.data;
  },

  // Mark notification as read
  markAsRead: async (id) => {
    const response = await api.put(`${BASE_URL}/${id}/read`);
    return response.data;
  },

  // Mark multiple notifications as read
  markBulkAsRead: async (notificationIds) => {
    const response = await api.post(`${BASE_URL}/bulk-read`, { notificationIds });
    return response.data;
  },

  // Delete notification
  deleteNotification: async (id) => {
    const response = await api.delete(`${BASE_URL}/${id}`);
    return response.data;
  },
};