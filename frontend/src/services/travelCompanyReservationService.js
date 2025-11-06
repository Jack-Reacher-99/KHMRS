import api from './api';

const BASE_URL = '/travel-company-reservations';

export const travelCompanyReservationService = {
  // CRUD operations
  create: async (data) => {
    const response = await api.post(BASE_URL, data);
    return response.data;
  },

  getAll: async () => {
    const response = await api.get(BASE_URL);
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`${BASE_URL}/${id}`);
    return response.data;
  },

  update: async (id, data) => {
    const response = await api.put(`${BASE_URL}/${id}`, data);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`${BASE_URL}/${id}`);
    return response.data;
  },

  // Custom queries
  getByTravelCompanyId: async (companyId) => {
    const response = await api.get(`${BASE_URL}/company/${companyId}`);
    return response.data;
  },

  getByReservationId: async (reservationId) => {
    const response = await api.get(`${BASE_URL}/reservation/${reservationId}`);
    return response.data;
  },
};
