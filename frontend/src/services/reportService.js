import api from './api';

const BASE_URL = '/reports';

export const reportService = {
  getNightAudit: async (params) => {
    const response = await api.get(`${BASE_URL}/night-audit`, { params });
    return response.data;
  },

  getOccupancyReport: async (params) => {
    const response = await api.get(`${BASE_URL}/occupancy`, { params });
    return response.data;
  },

  getRevenueReport: async (params) => {
    const response = await api.get(`${BASE_URL}/revenue`, { params });
    return response.data;
  },

  getProjectedOccupancy: async (params) => {
    const response = await api.get(`${BASE_URL}/projected-occupancy`, { params });
    return response.data;
  },

  getTravelCompanyStatement: async (companyId, params) => {
    const response = await api.get(`${BASE_URL}/travel-company-statement/${companyId}`, { params });
    return response.data;
  },
};
