import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { authAPI } from '../services/api';
import './Login.css';

const Login = () => {
  const [isRegister, setIsRegister] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'customer' });
  const [loading, setLoading] = useState(false);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      if (!formData.email || !formData.password) {
        alert('Please fill in all fields');
        setLoading(false);
        return;
      }

      if (isRegister && !formData.name) {
        alert('Please enter your name');
        setLoading(false);
        return;
      }

      let response;
      if (isRegister) {
        response = await authAPI.register(formData);
      } else {
        response = await authAPI.login({ 
          email: formData.email, 
          password: formData.password 
        });
      }

      const { data } = response;
      login(data.user, data.token);
      
      // Navigate based on role
      if (data.user.role === 'owner') {
        navigate('/owner/dashboard');
      } else {
        navigate('/customer/menu');
      }
    } catch (error) {
      console.error('Error:', error);
      const errorMsg = error.response?.data?.message || error.message;
      alert('Error: ' + errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-background">
        <div className="login-overlay"></div>
      </div>
      
      <div className="login-container">
        <div className="login-card">
          <div className="login-header">
            <div className="logo">🍽️</div>
            <h1>{isRegister ? 'Create Account' : 'Welcome Back'}</h1>
            <p className="login-subtitle">
              {isRegister 
                ? 'Join us to manage your restaurant' 
                : 'Sign in to continue to your dashboard'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="login-form">
            {isRegister && (
              <div className="form-group">
                <label>Full Name</label>
                <input 
                  type="text" 
                  name="name" 
                  placeholder="Enter your full name" 
                  value={formData.name}
                  onChange={handleChange} 
                  required 
                />
              </div>
            )}
            
            <div className="form-group">
              <label>Email Address</label>
              <input 
                type="email" 
                name="email" 
                placeholder="Enter your email" 
                value={formData.email}
                onChange={handleChange} 
                required 
              />
            </div>
            
            <div className="form-group">
              <label>Password</label>
              <input 
                type="password" 
                name="password" 
                placeholder="Enter your password" 
                value={formData.password}
                onChange={handleChange} 
                required 
              />
            </div>

            {isRegister && (
              <div className="form-group">
                <label>Account Type</label>
                <div className="role-selector">
                  <button
                    type="button"
                    className={`role-btn ${formData.role === 'customer' ? 'active' : ''}`}
                    onClick={() => setFormData({ ...formData, role: 'customer' })}
                  >
                    👤 Customer
                  </button>
                  <button
                    type="button"
                    className={`role-btn ${formData.role === 'owner' ? 'active' : ''}`}
                    onClick={() => setFormData({ ...formData, role: 'owner' })}
                  >
                    👔 Owner
                  </button>
                </div>
              </div>
            )}

            <button 
              type="submit" 
              className="submit-btn" 
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner"></span>
                  {isRegister ? 'Creating Account...' : 'Signing In...'}
                </>
              ) : (
                isRegister ? 'Create Account' : 'Sign In'
              )}
            </button>
          </form>

          <div className="login-footer">
            <button 
              onClick={() => setIsRegister(!isRegister)} 
              className="toggle-btn"
            >
              {isRegister 
                ? 'Already have an account? Sign In' 
                : "Don't have an account? Sign Up"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
