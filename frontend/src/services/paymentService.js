import api from './api';

const BASE_URL = '/payments';

export const paymentService = {
  // CRUD operations
  createPayment: async (data) => {
    const response = await api.post(BASE_URL, data);
    return response.data;
  },

  getAllPayments: async () => {
    const response = await api.get(BASE_URL);
    return response.data;
  },

  getPaymentById: async (id) => {
    const response = await api.get(`${BASE_URL}/${id}`);
    return response.data;
  },

  updatePayment: async (id, data) => {
    const response = await api.put(`${BASE_URL}/${id}`, data);
    return response.data;
  },

  deletePayment: async (id) => {
    const response = await api.delete(`${BASE_URL}/${id}`);
    return response.data;
  },

  // Custom queries
  getPaymentsByReservationId: async (reservationId) => {
    const response = await api.get(`${BASE_URL}/reservation/${reservationId}`);
    return response.data;
  },

  getPaymentsByCustomerId: async (customerId) => {
    const response = await api.get(`${BASE_URL}/customer/${customerId}`);
    return response.data;
  },

  getTotalIncomeForRoom: async (roomId) => {
    const response = await api.get(`${BASE_URL}/room/income/${roomId}`);
    return response.data;
  },

  // Stripe operations
  authorizePayment: async (data) => {
    const response = await api.post(`${BASE_URL}/authorize`, data);
    return response.data;
  },

  capturePayment: async (id) => {
    const response = await api.post(`${BASE_URL}/${id}/capture`);
    return response.data;
  },

  refundPayment: async (id, data) => {
    const response = await api.post(`${BASE_URL}/${id}/refund`, data);
    return response.data;
  },
};
