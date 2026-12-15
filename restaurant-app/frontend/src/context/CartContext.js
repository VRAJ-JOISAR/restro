import React, { createContext, useState } from 'react';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const addToCart = (item) => {
    const existing = cart.find(c => c._id === item._id);
    if (existing) {
      setCart(cart.map(c => c._id === item._id ? { ...c, quantity: c.quantity + 1 } : c));
    } else {
      setCart([...cart, { ...item, quantity: 1 }]);
    }
    setIsCartOpen(true); // Open cart when item is added
  };

  const removeFromCart = (itemId) => {
    setCart(cart.filter(c => c._id !== itemId));
  };

  const updateQuantity = (itemId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(itemId);
    } else {
      setCart(cart.map(c => c._id === itemId ? { ...c, quantity } : c));
    }
  };

  const incrementQuantity = (itemId) => {
    setCart(cart.map(c => c._id === itemId ? { ...c, quantity: c.quantity + 1 } : c));
  };

  const decrementQuantity = (itemId) => {
    const item = cart.find(c => c._id === itemId);
    if (item && item.quantity > 1) {
      setCart(cart.map(c => c._id === itemId ? { ...c, quantity: c.quantity - 1 } : c));
    } else {
      removeFromCart(itemId);
    }
  };

  const clearCart = () => {
    setCart([]);
    setIsCartOpen(false);
  };

  const getTotal = () => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const getTotalQuantity = () => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  };

  return (
    <CartContext.Provider value={{ 
      cart, 
      addToCart, 
      removeFromCart, 
      updateQuantity, 
      incrementQuantity,
      decrementQuantity,
      clearCart, 
      getTotal,
      getTotalQuantity,
      isCartOpen,
      setIsCartOpen
    }}>
      {children}
    </CartContext.Provider>
  );
};