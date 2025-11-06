import api from './api';

const BASE_URL = '/customers';

export const customerService = {
  // CRUD operations
  getAllCustomers: async (params = {}) => {
    const { page = 1, limit = 10, search = '' } = params;
    const response = await api.get(BASE_URL, {
      params: { page, limit, search },
    });
    return response.data;
  },

  getCustomerById: async (id) => {
    const response = await api.get(`${BASE_URL}/${id}`);
    return response.data;
  },

  createCustomer: async (data) => {
    const response = await api.post(BASE_URL, data);
    return response.data;
  },

  updateCustomer: async (id, data) => {
    const response = await api.put(`${BASE_URL}/${id}`, data);
    return response.data;
  },

  deleteCustomer: async (id) => {
    const response = await api.delete(`${BASE_URL}/${id}`);
    return response.data;
  },
};
