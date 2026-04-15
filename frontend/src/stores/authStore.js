import { create } from 'zustand';
import { authService } from '../services/api';

export const useAuthStore = create((set, get) => ({
  user: null,
  token: localStorage.getItem('token') || null,
  isAuthenticated: !!localStorage.getItem('token'),
  isLoading: true,
  isInitialized: false,
  error: null,

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authService.login({ email, password });
      const { user, token } = response.data;
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      set({ user, token, isAuthenticated: true, isLoading: false, isInitialized: true });
      return true;
    } catch (error) {
      set({ error: error.response?.data?.error || 'Login failed', isLoading: false, isInitialized: true });
      return false;
    }
  },

  register: async (name, email, phone, password, passwordConfirmation) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authService.register({ name, email, phone, password, password_confirmation: passwordConfirmation });
      const { user, token } = response.data;
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      set({ user, token, isAuthenticated: true, isLoading: false, isInitialized: true });
      return true;
    } catch (error) {
      set({ error: error.response?.data?.message || 'Registration failed', isLoading: false, isInitialized: true });
      return false;
    }
  },

  logout: async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.error('Logout error:', error);
    }
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    set({ user: null, token: null, isAuthenticated: false, isLoading: false, isInitialized: true });
    window.location.href = '/';
  },

  fetchUser: async () => {
    if (!get().token) {
      set({ isLoading: false, isInitialized: true });
      return;
    }
    set({ isLoading: true });
    try {
      const response = await authService.getMe();
      localStorage.setItem('user', JSON.stringify(response.data));
      set({ user: response.data, isLoading: false, isInitialized: true });
    } catch (_error) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      set({ user: null, token: null, isAuthenticated: false, isLoading: false, isInitialized: true });
    }
  },

  updateProfile: async (data) => {
    set({ isLoading: true });
    try {
      const response = await authService.updateProfile(data);
      set({ user: response.data.user, isLoading: false });
      return true;
    } catch (error) {
      set({ error: error.response?.data?.message || 'Update failed', isLoading: false });
      return false;
    }
  },
}));