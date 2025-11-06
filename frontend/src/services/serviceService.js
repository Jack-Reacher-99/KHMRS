import api from './api';

const BASE_URL = '/services';

export const serviceService = {
  // CRUD operations
  createService: async (data) => {
    const response = await api.post(BASE_URL, data);
    return response.data;
  },

  getAllServices: async () => {
    const response = await api.get(BASE_URL);
    return response.data;
  },

  getServiceById: async (id) => {
    const response = await api.get(`${BASE_URL}/${id}`);
    return response.data;
  },

  updateService: async (id, data) => {
    const response = await api.put(`${BASE_URL}/${id}`, data);
    return response.data;
  },

  deleteService: async (id) => {
    const response = await api.delete(`${BASE_URL}/${id}`);
    return response.data;
  },

  // Custom queries
  getServicesByReservationId: async (reservationId) => {
    const response = await api.get(`${BASE_URL}/reservation/${reservationId}`);
    return response.data;
  },

  getServicesByType: async (type) => {
    const response = await api.get(`${BASE_URL}/type/${type}`);
    return response.data;
  },
};
