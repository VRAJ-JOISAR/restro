import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { orderAPI } from '../../services/api';
import './OrderHistory.css';

const OrderHistory = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all'); // all, billed, served
  const navigate = useNavigate();

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const { data } = await orderAPI.getAllOrders();
      let filtered = data;
      
      if (filter === 'billed') {
        filtered = data.filter(o => o.status === 'billed');
      } else if (filter === 'served') {
        filtered = data.filter(o => o.status === 'served');
      }
      
      setOrders(filtered);
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to fetch order history';
      setError(errorMessage);
      console.error('Failed to fetch orders:', err);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleViewInvoice = (orderId) => {
    navigate(`/owner/invoice/${orderId}`);
  };

  if (loading) {
    return <div className="loading-state">Loading order history...</div>;
  }

  if (error) {
    return (
      <div className="error-state">
        <p>{error}</p>
        <button onClick={fetchOrders} className="retry-btn">Retry</button>
      </div>
    );
  }

  return (
    <div className="order-history">
      <div className="history-header">
        <h2>Order History</h2>
        <div className="filter-buttons">
          <button
            className={filter === 'all' ? 'active' : ''}
            onClick={() => setFilter('all')}
          >
            All Orders
          </button>
          <button
            className={filter === 'billed' ? 'active' : ''}
            onClick={() => setFilter('billed')}
          >
            Billed
          </button>
          <button
            className={filter === 'served' ? 'active' : ''}
            onClick={() => setFilter('served')}
          >
            Served
          </button>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="empty-state">No orders found</div>
      ) : (
        <div className="history-table-container">
          <table className="history-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Table</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(order => (
                <tr key={order._id}>
                  <td>{new Date(order.orderDate).toLocaleDateString()}</td>
                  <td><strong>{order.tableNumber}</strong></td>
                  <td>{order.customerId?.name || 'N/A'}</td>
                  <td>{order.items.length} items</td>
                  <td>₹{order.totalAmount.toFixed(2)}</td>
                  <td>
                    <span className={`status-badge status-${order.status}`}>
                      {order.status}
                    </span>
                  </td>
                  <td>
                    {order.status === 'billed' ? (
                      <button
                        className="invoice-btn"
                        onClick={() => handleViewInvoice(order._id)}
                      >
                        View Invoice
                      </button>
                    ) : (
                      <span className="no-invoice">-</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default OrderHistory;
