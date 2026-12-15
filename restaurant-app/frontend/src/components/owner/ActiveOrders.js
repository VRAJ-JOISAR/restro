import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { orderAPI } from '../../services/api';
import './ActiveOrders.css';

const ActiveOrders = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchActiveOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const { data } = await orderAPI.getActiveOrders();
      setOrders(data);
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to fetch active orders';
      setError(errorMessage);
      console.error('Error fetching active orders:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchActiveOrders();
    // Refresh every 10 seconds
    const interval = setInterval(fetchActiveOrders, 10000);
    return () => clearInterval(interval);
  }, [fetchActiveOrders]);

  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      await orderAPI.updateOrderStatus(orderId, newStatus);
      fetchActiveOrders();
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to update order status';
      alert(errorMessage);
      console.error('Error updating order status:', err);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      ordered: '#ff9800',
      preparing: '#2196f3',
      served: '#4caf50',
      billed: '#9e9e9e'
    };
    return colors[status] || '#666';
  };

  const getStatusLabel = (status) => {
    const labels = {
      ordered: '📝 Ordered',
      preparing: '👨‍🍳 Preparing',
      served: '✅ Served',
      billed: '💰 Billed'
    };
    return labels[status] || status;
  };

  if (loading) {
    return <div className="loading-state">Loading active orders...</div>;
  }

  if (error) {
    return (
      <div className="error-state">
        <p>{error}</p>
        <button onClick={fetchActiveOrders} className="retry-btn">Retry</button>
      </div>
    );
  }

  return (
    <div className="active-orders">
      <div className="orders-header">
        <h2>Kitchen View - Active Orders</h2>
        <button onClick={fetchActiveOrders} className="refresh-btn">🔄 Refresh</button>
      </div>

      {orders.length === 0 ? (
        <div className="empty-state">
          <p>No active orders at the moment</p>
        </div>
      ) : (
        <div className="orders-grid">
          {orders.map(order => (
            <div key={order._id} className="order-card">
              <div className="order-header">
                <div className="order-info">
                  <h3>Table {order.tableNumber}</h3>
                  <p className="order-date">
                    {new Date(order.orderDate).toLocaleString()}
                  </p>
                </div>
                <div 
                  className="status-badge"
                  style={{ backgroundColor: getStatusColor(order.status) }}
                >
                  {getStatusLabel(order.status)}
                </div>
              </div>

              <div className="order-items">
                <h4>Items:</h4>
                <ul>
                  {order.items.map((item, idx) => (
                    <li key={idx}>
                      <span className="item-name">{item.name}</span>
                      <span className="item-qty">x{item.quantity}</span>
                      <span className="item-price">₹{item.subtotal.toFixed(2)}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="order-total">
                <strong>Total: ₹{order.totalAmount.toFixed(2)}</strong>
              </div>

              <div className="order-actions">
                {order.status === 'ordered' && (
                  <button
                    className="status-btn preparing"
                    onClick={() => handleStatusUpdate(order._id, 'preparing')}
                  >
                    Start Preparing
                  </button>
                )}
                {order.status === 'preparing' && (
                  <button
                    className="status-btn served"
                    onClick={() => handleStatusUpdate(order._id, 'served')}
                  >
                    Mark as Served
                  </button>
                )}
                {order.status === 'served' && (
                  <button
                    className="status-btn billed"
                    onClick={() => navigate(`/owner/invoice/${order._id}`)}
                  >
                    Generate Bill
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ActiveOrders;
