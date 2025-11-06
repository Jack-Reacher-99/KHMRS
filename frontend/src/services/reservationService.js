import api from './api';

const BASE_URL = '/reservations';

export const reservationService = {
  // CRUD operations
  createReservation: async (data) => {
    const response = await api.post(BASE_URL, data);
    return response.data;
  },

  getAllReservations: async () => {
    const response = await api.get(BASE_URL);
    return response.data;
  },

  getReservationById: async (id) => {
    const response = await api.get(`${BASE_URL}/${id}`);
    return response.data;
  },

  updateReservation: async (id, data) => {
    const response = await api.put(`${BASE_URL}/${id}`, data);
    return response.data;
  },

  deleteReservation: async (id) => {
    const response = await api.delete(`${BASE_URL}/${id}`);
    return response.data;
  },

  // Custom queries
  getReservationsByCustomerId: async (customerId) => {
    const response = await api.get(`${BASE_URL}/customer/${customerId}`);
    return response.data;
  },

  getReservationsByUserId: async (userId) => {
    const response = await api.get(`${BASE_URL}/user/${userId}`);
    return response.data;
  },

  getReservationsByDate: async (params) => {
    const response = await api.get(`${BASE_URL}/date`, { params });
    return response.data;
  },

  getReservationsByStatus: async (status) => {
    const response = await api.get(`${BASE_URL}/status/${status}`);
    return response.data;
  },

  // Check-in/Check-out/Extend
  checkIn: async (id, data) => {
    const response = await api.post(`${BASE_URL}/${id}/checkin`, data);
    return response.data.data || response.data;
  },

  checkOut: async (id, data) => {
    const response = await api.post(`${BASE_URL}/${id}/checkout`, data);
    return response.data.data || response.data;
  },

  extendReservation: async (id, data) => {
    const response = await api.patch(`${BASE_URL}/${id}/extend`, data);
    return response.data.data || response.data;
  },
};
