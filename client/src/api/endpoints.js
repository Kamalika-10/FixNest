import api from './axios';

// ---- Auth ----
export const registerUser = (data) => api.post('/auth/register', data);
export const loginUser = (data) => api.post('/auth/login', data);
export const getMe = () => api.get('/auth/me');

// ---- Users / Providers ----
export const updateProfile = (data) => api.put('/users/profile', data);
export const getProviders = (params) => api.get('/users/providers', { params });
export const getProviderById = (id) => api.get(`/users/providers/${id}`);

// ---- Services ----
export const getServices = (params) => api.get('/services', { params });
export const getServiceById = (id) => api.get(`/services/${id}`);
export const createService = (data) => api.post('/services', data);
export const updateService = (id, data) => api.put(`/services/${id}`, data);
export const deleteService = (id) => api.delete(`/services/${id}`);

// ---- Bookings ----
export const createBooking = (data) => api.post('/bookings', data);
export const getMyBookings = (params) => api.get('/bookings/my', { params });
export const getBookingById = (id) => api.get(`/bookings/${id}`);
export const updateBookingStatus = (id, data) => api.put(`/bookings/${id}/status`, data);

// ---- Reviews ----
export const createReview = (data) => api.post('/reviews', data);
export const getProviderReviews = (providerId) => api.get(`/reviews/provider/${providerId}`);

// ---- Admin ----
export const getDashboardStats = () => api.get('/admin/dashboard');
export const getAllUsers = (params) => api.get('/admin/users', { params });
export const updateUserStatus = (id, data) => api.put(`/admin/users/${id}`, data);
export const deleteUser = (id) => api.delete(`/admin/users/${id}`);
export const getAllBookings = (params) => api.get('/admin/bookings', { params });
