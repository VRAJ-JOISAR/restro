import React, { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import { orderAPI } from '../services/api';
import './Cart.css';

const Cart = () => {
  const { 
    cart, 
    removeFromCart, 
    incrementQuantity, 
    decrementQuantity, 
    getTotal, 
    getTotalQuantity,
    clearCart 
  } = useContext(CartContext);
  const { user } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const navigate = useNavigate();

  const subtotal = getTotal();
  const totalQuantity = getTotalQuantity();

  const [tableNumber, setTableNumber] = useState('');

  const handleCheckout = async () => {
    if (cart.length === 0) {
      alert('Your cart is empty. Please add items before checkout.');
      return;
    }

    if (!tableNumber || tableNumber.trim() === '') {
      alert('Please enter a table number');
      return;
    }

    setLoading(true);
    setSuccessMessage('');
    
    try {
      // Format order data according to API specification
      const orderData = {
        customer: user?._id || user?.id, // Get customer ID from user context
        tableNumber: tableNumber.trim(),
        items: cart.map(({ _id, quantity }) => ({
          item: _id,
          quantity: quantity
        }))
      };

      await orderAPI.createOrder(orderData);
      setSuccessMessage('✅ Order placed successfully! Your order is being prepared.');
      
      // Clear cart after successful order
      setTimeout(() => {
        clearCart();
        setSuccessMessage('');
        navigate('/customer/menu');
      }, 3000);
    } catch (error) {
      alert('Error placing order: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="cart-page-container">
      <div className="cart-header">
        <h1>🛒 Your Shopping Cart</h1>
        <p className="cart-subtitle">Review your items and proceed to checkout</p>
      </div>

      {cart.length === 0 ? (
        <div className="empty-cart-page">
          <div className="empty-cart-icon">🛒</div>
          <h2>Your cart is empty</h2>
          <p>Looks like you haven't added anything to your cart yet.</p>
          <button className="continue-shopping-btn" onClick={() => navigate('/customer/menu')}>
            Continue Shopping
          </button>
        </div>
      ) : (
        <div className="cart-content">
          <div className="cart-items-section">
            {cart.map(item => (
              <div key={item._id} className="cart-item-card">
                <div className="cart-item-details">
                  <h3 className="cart-item-name">{item.name}</h3>
                  {item.description && (
                    <p className="cart-item-description">{item.description}</p>
                  )}
                  <p className="cart-item-unit-price">₹{item.price} per item</p>
                </div>
                
                <div className="cart-item-quantity">
                  <label>Quantity:</label>
                  <div className="quantity-controls">
                    <button 
                      className="qty-btn decrease" 
                      onClick={() => decrementQuantity(item._id)}
                      aria-label="Decrease quantity"
                    >
                      −
                    </button>
                    <span className="quantity-value">{item.quantity}</span>
                    <button 
                      className="qty-btn increase" 
                      onClick={() => incrementQuantity(item._id)}
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="cart-item-subtotal">
                  <span className="subtotal-label">Subtotal:</span>
                  <span className="subtotal-amount">₹{(item.price * item.quantity).toFixed(2)}</span>
                </div>

                <button 
                  className="remove-item-btn" 
                  onClick={() => removeFromCart(item._id)}
                  title="Remove item"
                >
                  🗑️ Remove
                </button>
              </div>
            ))}
          </div>

          <div className="cart-summary-section">
            <div className="summary-card">
              <h2>Cart Summary</h2>
              
              <div className="table-number-section">
                <label htmlFor="tableNumber">Table Number *</label>
                <input
                  id="tableNumber"
                  type="text"
                  placeholder="e.g., T1, T2, Table 5"
                  value={tableNumber}
                  onChange={(e) => setTableNumber(e.target.value)}
                  className="table-input"
                  required
                />
              </div>

              <div className="summary-details">
                <div className="summary-row">
                  <span>Total Items:</span>
                  <span className="summary-value">{totalQuantity}</span>
                </div>
                <div className="summary-row">
                  <span>Subtotal:</span>
                  <span className="summary-value">₹{subtotal.toFixed(2)}</span>
                </div>
                <div className="summary-divider"></div>
                <div className="summary-row total-row">
                  <span>Grand Total:</span>
                  <span className="summary-value total-amount">₹{subtotal.toFixed(2)}</span>
                </div>
              </div>

              {successMessage && (
                <div className="success-message">
                  {successMessage}
                </div>
              )}

              <button 
                className="checkout-btn" 
                onClick={handleCheckout} 
                disabled={loading || cart.length === 0}
              >
                {loading ? (
                  <>
                    <span className="spinner"></span>
                    Processing...
                  </>
                ) : (
                  '🛒 Proceed to Checkout'
                )}
              </button>

              <button 
                className="continue-shopping-link" 
                onClick={() => navigate('/customer/menu')}
              >
                ← Continue Shopping
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;