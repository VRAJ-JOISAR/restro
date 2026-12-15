import React from 'react';
import Menu from './Menu';
import './CustomerDashboard.css';

const CustomerDashboard = () => {
  return (
    <div className="customer-dashboard">
      <div className="customer-header">
        <h1>🍽️ Welcome to Our Restaurant</h1>
        <p>Browse our menu and place your order</p>
      </div>
      
      {/* This will show Menu by default, Cart is accessible via navigation */}
      <div className="customer-content">
        <Menu />
      </div>
    </div>
  );
};

export default CustomerDashboard;
