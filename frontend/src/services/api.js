import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authService = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (data) => api.post('/auth/reset-password', data),
};

export const productService = {
  getAll: (params) => api.get('/products', { params }),
  getFeatured: () => api.get('/products/featured'),
  getBestSellers: () => api.get('/products', { params: { is_best_seller: true } }),
  getNewArrivals: () => api.get('/products', { params: { is_new_arrival: true } }),
  getSpecialOffers: () => api.get('/products', { params: { is_special_offer: true } }),
  getRegularProducts: () => api.get('/products', { params: { is_best_seller: false, is_new_arrival: false, is_special_offer: false } }),
  getBySlug: (slug) => api.get(`/products/${slug}`),
};

export const categoryService = {
  getAll: () => api.get('/categories'),
  getAllFlat: () => api.get('/categories/all'),
  getBySlug: (slug) => api.get(`/categories/${slug}`),
};

export const cartService = {
  getCart: (sessionId) => api.get('/cart', { params: { session_id: sessionId } }),
  addItem: (data) => api.post('/cart/add', data),
  updateItem: (id, quantity) => api.put(`/cart/update/${id}`, { quantity }),
  removeItem: (id) => api.delete(`/cart/remove/${id}`),
  clearCart: (sessionId) => api.delete('/cart/clear', { params: { session_id: sessionId } }),
};

export const orderService = {
  getOrders: () => api.get('/orders'),
  getOrder: (id) => api.get(`/orders/${id}`),
  createOrder: (data) => api.post('/orders', data),
};

export const adminService = {
  getDashboard: () => api.get('/admin/dashboard'),
  getProducts: () => api.get('/admin/products'),
  getBestSellers: () => api.get('/admin/products', { params: { type: 'best_seller' } }),
  getNewArrivals: () => api.get('/admin/products', { params: { type: 'new_arrival' } }),
  getRegularProducts: () => api.get('/admin/products', { params: { type: 'regular' } }),
  getOrders: (params) => api.get('/admin/orders', { params }),
  updateOrderStatus: (id, status) => api.put(`/admin/orders/${id}/status`, { status }),
  updatePaymentStatus: (id, status) => api.put(`/admin/orders/${id}/payment`, { payment_status: status }),
  getUsers: (params) => api.get('/admin/users', { params }),
  updateUser: (id, data) => api.put(`/admin/users/${id}`, data),
  getInventory: () => api.get('/admin/inventory'),
  getLowStock: () => api.get('/admin/low-stock'),
  createProduct: (data) => api.post('/admin/products', data),
  updateProduct: (id, data) => api.put(`/admin/products/${id}`, data),
  deleteProduct: (id) => api.delete(`/admin/products/${id}`),
  createCategory: (data) => api.post('/admin/categories', data),
  updateCategory: (id, data) => api.put(`/admin/categories/${id}`, data),
  deleteCategory: (id) => api.delete(`/admin/categories/${id}`),
  getVariants: (productId) => api.get(`/admin/products/${productId}/variants`),
  createVariant: (productId, data) => api.post(`/admin/products/${productId}/variants`, data),
  updateVariant: (id, data) => api.put(`/admin/variants/${id}`, data),
  deleteVariant: (id) => api.delete(`/admin/variants/${id}`),
  getBanners: () => api.get('/admin/banners'),
  createBanner: (data) => api.post('/admin/banners', data),
  updateBanner: (id, data) => api.put(`/admin/banners/${id}`, data),
  deleteBanner: (id) => api.delete(`/admin/banners/${id}`),
  uploadImage: (formData) => api.post('/admin/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
};

export const bannerService = {
  getBanners: () => api.get('/banners'),
};

export const paymentService = {
  createPaymentIntent: (orderId) => api.post('/payment/create-intent', { order_id: orderId }),
};

export const settingsService = {
  getSettings: () => api.get('/settings'),
  updateSettings: (data) => api.put('/admin/settings', data),
  getCoupons: () => api.get('/admin/coupons'),
  createCoupon: (data) => api.post('/admin/coupons', data),
  updateCoupon: (id, data) => api.put(`/admin/coupons/${id}`, data),
  deleteCoupon: (id) => api.delete(`/admin/coupons/${id}`),
  getReviews: () => api.get('/admin/reviews'),
  approveReview: (id) => api.put(`/admin/reviews/${id}/approve`),
  deleteReview: (id) => api.delete(`/admin/reviews/${id}`),
  getNotifications: () => api.get('/admin/notifications'),
  markRead: (id) => api.put(`/admin/notifications/${id}/read`),
  deleteNotification: (id) => api.delete(`/admin/notifications/${id}`),
};

export default api;