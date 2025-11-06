import api from './api';

const BASE_URL = '/auth';

export const userService = {
  // User management
  getAllUsers: async () => {
    const response = await api.get(BASE_URL);
    return response.data;
  },

  getUserById: async (id) => {
    const response = await api.get(`${BASE_URL}/${id}`);
    return response.data;
  },

  updateUser: async (id, data) => {
    const response = await api.put(`${BASE_URL}/${id}`, data);
    return response.data;
  },

  deleteUser: async (id) => {
    const response = await api.delete(`${BASE_URL}/${id}`);
    return response.data;
  },

  // Profile management
  updateProfile: async (data) => {
    const response = await api.put(`${BASE_URL}/profile`, data);
    return response.data;
  },

  changePassword: async (data) => {
    const response = await api.put(`${BASE_URL}/change-password`, data);
    return response.data;
  },
};
