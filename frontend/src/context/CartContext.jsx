import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../services/api';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [cart, setCart] = useState({ items: [], subtotal: 0, exchangeSavings: 0, payableSubtotal: 0, itemCount: 0 });
  const [loading, setLoading] = useState(false);

  const fetchCart = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get('/public/cart');
      setCart(res.data);
    } catch {
      // Ignore if backend unavailable
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const addToCart = async (productId, quantity = 1, withExchange = false) => {
    const res = await api.post('/public/cart/items', { productId, quantity, withExchange });
    setCart(res.data);
    return res.data;
  };

  const updateQuantity = async (itemId, quantity) => {
    const res = await api.put(`/public/cart/items/${itemId}`, { quantity });
    setCart(res.data);
    return res.data;
  };

  const toggleExchange = async (itemId, withExchange) => {
    const res = await api.put(`/public/cart/items/${itemId}`, { withExchange });
    setCart(res.data);
    return res.data;
  };

  const removeItem = async (itemId) => {
    const res = await api.delete(`/public/cart/items/${itemId}`);
    setCart(res.data);
    return res.data;
  };

  const clearCart = async () => {
    await api.delete('/public/cart');
    setCart({ items: [], subtotal: 0, exchangeSavings: 0, payableSubtotal: 0, itemCount: 0 });
  };

  return (
    <CartContext.Provider
      value={{ cart, loading, fetchCart, addToCart, updateQuantity, toggleExchange, removeItem, clearCart }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
