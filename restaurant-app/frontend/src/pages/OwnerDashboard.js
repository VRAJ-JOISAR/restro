import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ActiveOrders from '../components/owner/ActiveOrders';
import OrderHistory from '../components/owner/OrderHistory';
import AnalyticsPage from '../components/owner/AnalyticsPage';
import './OwnerDashboard.css';

const OwnerDashboard = () => {
  const [activeTab, setActiveTab] = useState('active-orders');
  const navigate = useNavigate();

  const tabs = [
    { id: 'active-orders', label: '🔄 Active Orders', component: <ActiveOrders /> },
    { id: 'order-history', label: '📋 Order History', component: <OrderHistory /> },
    { id: 'analytics', label: '📊 Analytics', component: <AnalyticsPage /> }
  ];

  return (
    <div className="owner-dashboard">
      <div className="dashboard-header">
        <div className="header-content">
          <h1>🍽️ Restaurant Management Dashboard</h1>
          <p>Manage orders, view analytics, and generate invoices</p>
        </div>
      </div>

      <div className="dashboard-tabs">
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="dashboard-content">
        {tabs.find(tab => tab.id === activeTab)?.component}
      </div>
    </div>
  );
};

export default OwnerDashboard;

