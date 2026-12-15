import React, { useState, useEffect } from 'react';
import { analyticsAPI } from '../../services/api';
import './AnalyticsPage.css';

const AnalyticsPage = () => {
  const [totalSales, setTotalSales] = useState({ totalSales: 0, orderCount: 0 });
  const [topItems, setTopItems] = useState([]);
  const [topCategories, setTopCategories] = useState([]);
  const [dailyRevenue, setDailyRevenue] = useState([]);
  const [monthlyRevenue, setMonthlyRevenue] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAllAnalytics();
  }, []);

  const fetchAllAnalytics = async () => {
    try {
      const [sales, items, categories, daily, monthly] = await Promise.all([
        analyticsAPI.getTotalSales(),
        analyticsAPI.getTopSellingItems({ limit: 10 }),
        analyticsAPI.getTopCategories(),
        analyticsAPI.getDailyRevenue({ days: 30 }),
        analyticsAPI.getMonthlyRevenue({ months: 12 })
      ]);

      setTotalSales(sales.data);
      setTopItems(items.data);
      setTopCategories(categories.data);
      setDailyRevenue(daily.data);
      setMonthlyRevenue(monthly.data);
    } catch (err) {
      console.error('Failed to fetch analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading-state">Loading analytics...</div>;
  }

  return (
    <div className="analytics-page">
      <div className="analytics-header">
        <h2>Sales Analytics & Reports</h2>
        <button onClick={fetchAllAnalytics} className="refresh-btn">🔄 Refresh</button>
      </div>

      {/* Summary Cards */}
      <div className="summary-cards">
        <div className="summary-card">
          <div className="card-icon">💰</div>
          <div className="card-content">
            <h3>Total Sales</h3>
            <p className="card-value">₹{totalSales.totalSales.toFixed(2)}</p>
          </div>
        </div>
        <div className="summary-card">
          <div className="card-icon">📦</div>
          <div className="card-content">
            <h3>Total Orders</h3>
            <p className="card-value">{totalSales.orderCount}</p>
          </div>
        </div>
        <div className="summary-card">
          <div className="card-icon">📊</div>
          <div className="card-content">
            <h3>Avg Order Value</h3>
            <p className="card-value">
              ₹{totalSales.orderCount > 0 
                ? (totalSales.totalSales / totalSales.orderCount).toFixed(2) 
                : '0.00'}
            </p>
          </div>
        </div>
      </div>

      {/* Top Selling Items */}
      <div className="analytics-section">
        <h3>Top Selling Items</h3>
        <div className="items-list">
          {topItems.length > 0 ? (
            <table className="analytics-table">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Item Name</th>
                  <th>Quantity Sold</th>
                  <th>Revenue</th>
                </tr>
              </thead>
              <tbody>
                {topItems.map((item, idx) => (
                  <tr key={item._id}>
                    <td>#{idx + 1}</td>
                    <td>{item.name}</td>
                    <td>{item.totalQuantity}</td>
                    <td>₹{item.totalRevenue.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="no-data">No data available</p>
          )}
        </div>
      </div>

      {/* Top Categories */}
      <div className="analytics-section">
        <h3>Most Popular Categories</h3>
        <div className="categories-list">
          {topCategories.length > 0 ? (
            <div className="categories-grid">
              {topCategories.map((cat, idx) => (
                <div key={cat._id} className="category-card">
                  <div className="category-rank">#{idx + 1}</div>
                  <h4>{cat.categoryName}</h4>
                  <p>Orders: {cat.totalOrders}</p>
                  <p>Items: {cat.totalQuantity}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="no-data">No data available</p>
          )}
        </div>
      </div>

      {/* Revenue Trends */}
      <div className="analytics-section">
        <h3>Daily Revenue (Last 30 Days)</h3>
        <div className="revenue-chart">
          {dailyRevenue.length > 0 ? (
            <div className="chart-container">
              {dailyRevenue.map((day, idx) => {
                const maxRevenue = Math.max(...dailyRevenue.map(d => d.revenue));
                const height = (day.revenue / maxRevenue) * 100;
                return (
                  <div key={idx} className="chart-bar">
                    <div 
                      className="bar" 
                      style={{ height: `${height}%` }}
                      title={`${day._id}: ₹${day.revenue.toFixed(2)}`}
                    ></div>
                    <span className="bar-label">{new Date(day._id).getDate()}</span>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="no-data">No data available</p>
          )}
        </div>
      </div>

      {/* Monthly Revenue */}
      <div className="analytics-section">
        <h3>Monthly Revenue (Last 12 Months)</h3>
        <div className="monthly-revenue">
          {monthlyRevenue.length > 0 ? (
            <table className="analytics-table">
              <thead>
                <tr>
                  <th>Month</th>
                  <th>Revenue</th>
                  <th>Orders</th>
                </tr>
              </thead>
              <tbody>
                {monthlyRevenue.map((month, idx) => (
                  <tr key={idx}>
                    <td>{month._id}</td>
                    <td>₹{month.revenue.toFixed(2)}</td>
                    <td>{month.orderCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="no-data">No data available</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPage;

