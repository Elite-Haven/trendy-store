import { create } from 'zustand';
import { cartService } from '../services/api';

const getSessionId = () => {
  let sessionId = localStorage.getItem('session_id');
  if (!sessionId) {
    sessionId = 'session_' + Math.random().toString(36).substring(2) + Date.now();
    localStorage.setItem('session_id', sessionId);
  }
  return sessionId;
};

export const useCartStore = create((set, get) => ({
  items: [],
  isLoading: false,
  sessionId: getSessionId(),

  fetchCart: async () => {
    set({ isLoading: true });
    try {
      const response = await cartService.getCart(get().sessionId);
      set({ items: response.data, isLoading: false });
    } catch (_error) {
      set({ isLoading: false });
    }
  },

  addItem: async (productId, quantity = 1) => {
    try {
      await cartService.addItem({
        product_id: productId,
        quantity,
        session_id: get().sessionId,
      });
      await get().fetchCart();
      return true;
    } catch (_error) {
      return false;
    }
  },

  updateItem: async (itemId, quantity) => {
    try {
      await cartService.updateItem(itemId, quantity);
      await get().fetchCart();
      return true;
    } catch (_error) {
      return false;
    }
  },

  removeItem: async (itemId) => {
    try {
      await cartService.removeItem(itemId);
      await get().fetchCart();
      return true;
    } catch (_error) {
      return false;
    }
  },

  clearCart: async () => {
    try {
      await cartService.clearCart(get().sessionId);
      set({ items: [] });
      return true;
    } catch (_error) {
      return false;
    }
  },

  getTotal: () => {
    return get().items.reduce((total, item) => {
      return total + (item.product?.price || 0) * item.quantity;
    }, 0);
  },

  getItemCount: () => {
    return get().items.reduce((count, item) => count + item.quantity, 0);
  },
}));