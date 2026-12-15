import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from './context/AuthContext';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { CartContext } from './context/CartContext';
import Login from './pages/Login';
import OwnerDashboard from './pages/OwnerDashboard';
import CustomerDashboard from './pages/CustomerDashboard';
import Menu from './pages/Menu';
import Cart from './pages/Cart';
import InvoicePage from './pages/InvoicePage';
import CartSidebar from './components/CartSidebar';
import './App.css';

// Protected Route Component
function ProtectedRoute({ children, allowedRoles }) {
  const { user, token } = useContext(AuthContext);

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    // Redirect based on role
    if (user?.role === 'owner') {
      return <Navigate to="/owner/dashboard" replace />;
    } else {
      return <Navigate to="/customer/menu" replace />;
    }
  }

  return children;
}

function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const { getTotalQuantity, setIsCartOpen } = useContext(CartContext);
  const navigate = useNavigate();
  const location = useLocation();
  const cartCount = getTotalQuantity();

  const handleCartClick = () => {
    if (cartCount > 0) {
      setIsCartOpen(true);
    } else {
      navigate(user?.role === 'owner' ? '/owner/dashboard' : '/customer/cart');
    }
  };

  const isOwner = user?.role === 'owner';
  const isCustomer = user?.role === 'customer';

  return (
    <nav className="navbar">
      <div className="navbar-left">
        <h1>🍽️ Delicious Restaurant</h1>
      </div>
      <div className="navbar-right">
        <span className="welcome-text">Welcome, {user?.name}</span>
        
        {isCustomer && (
          <>
            <button className="cart-icon-btn" onClick={handleCartClick} title="View Cart">
              🛒
              {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
            </button>
            <button 
              className={`nav-link-btn ${location.pathname.includes('/customer/menu') ? 'active' : ''}`}
              onClick={() => navigate('/customer/menu')}
            >
              Menu
            </button>
            <button 
              className={`nav-link-btn ${location.pathname.includes('/customer/cart') ? 'active' : ''}`}
              onClick={() => navigate('/customer/cart')}
            >
              Cart
            </button>
          </>
        )}

        {isOwner && (
          <>
            <button 
              className={`nav-link-btn ${location.pathname.includes('/owner/dashboard') ? 'active' : ''}`}
              onClick={() => navigate('/owner/dashboard')}
            >
              Dashboard
            </button>
          </>
        )}

        <button className="logout-btn" onClick={logout}>Logout</button>
      </div>
    </nav>
  );
}

function AppRoutes() {
  const { token, user } = useContext(AuthContext);

  if (!token) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <>
      <Navbar />
      <CartSidebar />
      <Routes>
        {/* Owner Routes */}
        <Route
          path="/owner/dashboard"
          element={
            <ProtectedRoute allowedRoles={['owner']}>
              <OwnerDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/owner/invoice/:orderId"
          element={
            <ProtectedRoute allowedRoles={['owner']}>
              <InvoicePage />
            </ProtectedRoute>
          }
        />

        {/* Customer Routes */}
        <Route
          path="/customer/menu"
          element={
            <ProtectedRoute allowedRoles={['customer']}>
              <CustomerDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/customer/cart"
          element={
            <ProtectedRoute allowedRoles={['customer']}>
              <Cart />
            </ProtectedRoute>
          }
        />

        {/* Legacy routes for backward compatibility */}
        <Route
          path="/menu"
          element={
            <ProtectedRoute allowedRoles={['customer']}>
              <Navigate to="/customer/menu" replace />
            </ProtectedRoute>
          }
        />
        <Route
          path="/cart"
          element={
            <ProtectedRoute allowedRoles={['customer']}>
              <Navigate to="/customer/cart" replace />
            </ProtectedRoute>
          }
        />

        {/* Default redirect based on role */}
        <Route
          path="*"
          element={
            <Navigate
              to={user?.role === 'owner' ? '/owner/dashboard' : '/customer/menu'}
              replace
            />
          }
        />
      </Routes>
    </>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <CartProvider>
          <AppRoutes />
        </CartProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
