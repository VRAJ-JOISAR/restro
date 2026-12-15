import axios from 'axios';

const API = axios.create({ baseURL: 'http://localhost:5000/api' });

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  register: (data) => API.post('/auth/register', data),
  login: (data) => API.post('/auth/login', data)
};

export const menuAPI = {
  getCategories: () => API.get('/menu/categories'),
  getMenuItems: (categoryId) => API.get('/menu/items', { params: { categoryId } }),
  addCategory: (data) => API.post('/menu/categories', data),
  addMenuItem: (data) => API.post('/menu/items', data)
};

export const orderAPI = {
  createOrder: (data) => API.post('/orders', data),
  getMyOrders: () => API.get('/orders/my-orders'),
  getAllOrders: () => API.get('/orders/all-orders'),
  getActiveOrders: () => API.get('/orders/active-orders'),
  getOrderById: (orderId) => API.get(`/orders/${orderId}`),
  updateOrderStatus: (orderId, status) => API.patch(`/orders/${orderId}/status`, { status }),
  generateInvoice: (orderId, data) => API.post(`/orders/${orderId}/invoice`, data)
};

export const analyticsAPI = {
  getTotalSales: (params) => API.get('/analytics/total-sales', { params }),
  getTopSellingItems: (params) => API.get('/analytics/top-items', { params }),
  getTopCategories: () => API.get('/analytics/top-categories'),
  getDailyRevenue: (params) => API.get('/analytics/daily-revenue', { params }),
  getMonthlyRevenue: (params) => API.get('/analytics/monthly-revenue', { params }),
  getItemCounts: () => API.get('/analytics/item-counts')
};

export default API;