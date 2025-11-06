import api from './api';

const BASE_URL = '/travel-companies';

export const travelCompanyService = {
  // CRUD operations
  createTravelCompany: async (data) => {
    const response = await api.post(BASE_URL, data);
    return response.data;
  },

  getAllTravelCompanies: async () => {
    const response = await api.get(BASE_URL);
    return response.data;
  },

  getTravelCompanyById: async (id) => {
    const response = await api.get(`${BASE_URL}/${id}`);
    return response.data;
  },

  updateTravelCompany: async (id, data) => {
    const response = await api.put(`${BASE_URL}/${id}`, data);
    return response.data;
  },

  deleteTravelCompany: async (id) => {
    const response = await api.delete(`${BASE_URL}/${id}`);
    return response.data;
  },
};
