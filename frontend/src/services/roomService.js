import api from './api';

const BASE_URL = '/rooms';

export const roomService = {
  // CRUD operations
  createRoom: async (data) => {
    const response = await api.post(BASE_URL, data);
    return response.data;
  },

  getAllRooms: async () => {
    const response = await api.get(BASE_URL);
    return response.data;
  },

  getRoomById: async (id) => {
    const response = await api.get(`${BASE_URL}/${id}`);
    return response.data;
  },

  updateRoom: async (id, data) => {
    const response = await api.put(`${BASE_URL}/${id}`, data);
    return response.data;
  },

  deleteRoom: async (id) => {
    const response = await api.delete(`${BASE_URL}/${id}`);
    return response.data;
  },

  // Custom queries
  getRoomsByType: async (type) => {
    const response = await api.get(`${BASE_URL}/type/${type}`);
    return response.data;
  },

  getRoomsByAvailability: async (available) => {
    const response = await api.get(`${BASE_URL}/availability`, {
      params: { available },
    });
    return response.data;
  },

  getRoomsByCapacity: async (min, max) => {
    const response = await api.get(`${BASE_URL}/capacity`, {
      params: { min, max },
    });
    return response.data;
  },

  getRoomsByBaseRate: async (min, max) => {
    const response = await api.get(`${BASE_URL}/baserate`, {
      params: { min, max },
    });
    return response.data;
  },
};
