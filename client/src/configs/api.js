import axios from 'axios';

// Base API configuration
const API_BASE_URL = 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add a request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// API endpoints
export const userAPI = {
  register: (userData) => api.post('/users/register', userData),
  login: (credentials) => api.post('/users/login', credentials),
  getAll: () => api.get('/users'),
};


export const ownerAPI = {
  register: (ownerData) => api.post('/owners/register', ownerData),
  login: (credentials) => api.post('/owners/login', credentials),
  addPG: (pgData) => api.post('/owners/pg', pgData),
  updatePG: (pgId, pgData) => api.put(`/owners/pg/${pgId}`, pgData),
  deletePG: (pgId) => api.delete(`/owners/pg/${pgId}`),
  getAllPGs: () => api.get('/owners/pgs'),
  getOwnerPGs: (ownerId) => api.get(`/owners/${ownerId}/pgs`),
  getAll: () => api.get('/owners'),
};

export const bookingAPI = {
  create: (bookingData) => api.post('/bookings', bookingData),
  getAll: () => api.get('/bookings'),
  getByPG: (pgId) => api.get(`/bookings/pg/${pgId}`),
};
export const paymentAPI = {
  generateUPIQR: (data) => api.post("/payments/upi/qr", data),
  confirmUPIPayment: (data) => api.post("/payments/upi/confirm", data),
  getOwnerPayments: (ownerId) => api.get(`/payments/owner/${ownerId}`),
  updatePaymentStatus: (paymentId, status) =>
    api.put(`/payments/${paymentId}/status`, { status }),
};




export default api;