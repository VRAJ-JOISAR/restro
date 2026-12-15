import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import './CartSidebar.css';

const CartSidebar = () => {
  const { 
    cart, 
    isCartOpen, 
    setIsCartOpen, 
    incrementQuantity, 
    decrementQuantity, 
    removeFromCart, 
    getTotal,
    getTotalQuantity 
  } = useContext(CartContext);
  const navigate = useNavigate();

  const handleViewCart = () => {
    setIsCartOpen(false);
    navigate('/cart');
  };

  if (!isCartOpen) return null;

  return (
    <>
      <div className="cart-overlay" onClick={() => setIsCartOpen(false)}></div>
      <div className="cart-sidebar">
        <div className="cart-sidebar-header">
          <h2>🛒 Your Cart</h2>
          <button className="close-cart" onClick={() => setIsCartOpen(false)}>×</button>
        </div>

        <div className="cart-sidebar-content">
          {cart.length === 0 ? (
            <div className="empty-cart">
              <p>Your cart is empty</p>
              <p className="empty-cart-hint">Add items from the menu to get started!</p>
            </div>
          ) : (
            <>
              <div className="cart-items-list">
                {cart.map(item => (
                  <div key={item._id} className="cart-sidebar-item">
                    <div className="cart-item-info">
                      <h4>{item.name}</h4>
                      <p className="cart-item-price">₹{item.price}</p>
                    </div>
                    <div className="cart-item-controls">
                      <button 
                        className="qty-btn minus" 
                        onClick={() => decrementQuantity(item._id)}
                      >
                        −
                      </button>
                      <span className="qty-value">{item.quantity}</span>
                      <button 
                        className="qty-btn plus" 
                        onClick={() => incrementQuantity(item._id)}
                      >
                        +
                      </button>
                      <button 
                        className="remove-btn" 
                        onClick={() => removeFromCart(item._id)}
                        title="Remove"
                      >
                        🗑️
                      </button>
                    </div>
                    <div className="cart-item-subtotal">
                      Subtotal: ₹{(item.price * item.quantity).toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>

              <div className="cart-sidebar-summary">
                <div className="summary-row">
                  <span>Total Items:</span>
                  <span className="summary-value">{getTotalQuantity()}</span>
                </div>
                <div className="summary-row total">
                  <span>Grand Total:</span>
                  <span className="summary-value">₹{getTotal().toFixed(2)}</span>
                </div>
              </div>

              <div className="cart-sidebar-actions">
                <button className="view-cart-btn" onClick={handleViewCart}>
                  View Full Cart
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
};

export default CartSidebar;

