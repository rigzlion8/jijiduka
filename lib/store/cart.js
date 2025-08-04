import { create } from 'zustand';
import axios from 'axios';

export const useCart = create((set, get) => ({
  isOpen: false,
  cartItems: [],
  isLoading: false,
  error: null,
  total: 0,

  openCart: () => set({ isOpen: true }),
  closeCart: () => set({ isOpen: false }),
  toggleCart: () => set((state) => ({ isOpen: !state.isOpen })),

  fetchCart: async () => {
    set({ isLoading: true });
    try {
      const response = await axios.get('/api/cart');
      const cartItems = response.data.items || [];
      
      // Calculate total
      const total = cartItems.reduce((sum, item) => {
        const product = item.product || item;
        // Always use the original price for calculations
        const price = product.price || 0;
        return sum + (price * item.quantity);
      }, 0);
      
      set({ cartItems, total: total || 0, isLoading: false });
    } catch (error) {
      console.error('Cart fetch error:', error);
      // If it's an auth error, redirect to login
      if (error.response?.status === 401) {
        // Only redirect if we're not already on login page
        const currentPath = window.location.pathname;
        if (currentPath !== '/login' && currentPath !== '/register') {
          window.location.href = `/login?from=${encodeURIComponent(currentPath)}`;
        }
        return;
      } else {
        set({ error: error.response?.data?.error || 'Failed to fetch cart', isLoading: false, total: 0 });
      }
    }
  },

  addToCart: async (product, quantity = 1, size = null, color = null) => {
    set({ isLoading: true });
    try {
      await axios.post('/api/cart', {
        productId: product._id,
        quantity,
        size,
        color
      });
      await get().fetchCart();
      set({ isOpen: true, error: null });
    } catch (error) {
      console.error('Add to cart error:', error);
      if (error.response?.status === 401) {
        // Only redirect if we're not already on login page
        const currentPath = window.location.pathname;
        if (currentPath !== '/login' && currentPath !== '/register') {
          window.location.href = `/login?from=${encodeURIComponent(currentPath)}`;
        }
        return;
      } else {
        set({ 
          error: error.response?.data?.error || 'Failed to add to cart. Please try again.', 
          isLoading: false 
        });
        // Show the error for a few seconds then clear it
        setTimeout(() => {
          set({ error: null });
        }, 5000);
      }
    }
  },

  removeFromCart: async (item) => {
    set({ isLoading: true });
    try {
      const product = item.product || item;
      await axios.delete('/api/cart', {
        data: {
          productId: product._id,
          size: item.size,
          color: item.color
        }
      });
      await get().fetchCart();
    } catch (error) {
      console.error('Remove from cart error:', error);
      // Don't show error for 404s - just refresh cart
      if (error.response?.status !== 404) {
        set({ error: error.response?.data?.error || 'Failed to remove item', isLoading: false });
      }
    } finally {
      set({ isLoading: false });
    }
  },

  updateQuantity: async (item, newQuantity) => {
    if (newQuantity < 1) return;
    
    set({ isLoading: true });
    try {
      const product = item.product || item;
      await axios.put('/api/cart', {
        productId: product._id,
        quantity: newQuantity,
        size: item.size,
        color: item.color
      });
      await get().fetchCart();
    } catch (error) {
      console.error('Update quantity error:', error);
      // Don't show error for 404s - just refresh cart
      if (error.response?.status !== 404) {
        set({ error: error.response?.data?.error || 'Failed to update quantity', isLoading: false });
      }
    } finally {
      set({ isLoading: false });
    }
  },

  clearCart: async () => {
    set({ isLoading: true });
    try {
      await axios.delete('/api/cart/clear');
      await get().fetchCart();
    } catch (error) {
      set({ error: error.response?.data?.error || 'Failed to clear cart', isLoading: false });
    }
  },

  cleanupCart: async () => {
    set({ isLoading: true });
    try {
      await axios.post('/api/cart/cleanup');
      await get().fetchCart();
    } catch (error) {
      console.error('Cart cleanup error:', error);
      set({ error: error.response?.data?.error || 'Failed to cleanup cart', isLoading: false });
    } finally {
      set({ isLoading: false });
    }
  }
}));

export default useCart;