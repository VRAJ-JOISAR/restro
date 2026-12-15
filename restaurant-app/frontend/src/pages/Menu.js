import React, { useEffect, useState, useContext } from 'react';
import { CartContext } from '../context/CartContext';
import { menuAPI } from '../services/api';
import './Menu.css';

const Menu = () => {
  const [categories, setCategories] = useState([]);
  const [items, setItems] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [loading, setLoading] = useState(false);
  const { addToCart } = useContext(CartContext);

  // Fetch menu items based on category
  const fetchMenuItems = async (categoryId) => {
    setLoading(true);
    try {
      const { data } = await menuAPI.getMenuItems(categoryId);
      setItems(data);
    } catch (error) {
      console.error('Error fetching menu items:', error);
      alert('Error fetching menu items');
    } finally {
      setLoading(false);
    }
  };

  // Load categories on component mount
  useEffect(() => {
    const loadCategories = async () => {
      setLoading(true);
      try {
        const { data } = await menuAPI.getCategories();
        setCategories(data);
        if (data.length > 0) {
          setSelectedCategory(data[0]._id);
          fetchMenuItems(data[0]._id);
        }
      } catch (error) {
        console.error('Error fetching categories:', error);
        alert('Error fetching categories');
      } finally {
        setLoading(false);
      }
    };

    loadCategories();
  }, []);

  // Handle category selection
  const handleCategoryClick = (categoryId) => {
    setSelectedCategory(categoryId);
    fetchMenuItems(categoryId);
  };

  // Handle add to cart
  const handleAddToCart = (item) => {
    addToCart(item);
    // Cart sidebar will automatically open via CartContext
  };

  return (
    <div className="menu-container">
      <h1>🍽️ Our Menu</h1>

      {/* Categories Section */}
      <div className="categories">
        {categories.length > 0 ? (
          categories.map(cat => (
            <button
              key={cat._id}
              onClick={() => handleCategoryClick(cat._id)}
              className={selectedCategory === cat._id ? 'active' : ''}
            >
              {cat.name}
            </button>
          ))
        ) : (
          <p>No categories available</p>
        )}
      </div>

      {/* Menu Items Section */}
      {loading ? (
        <div className="loading">
          <p>Loading menu items...</p>
        </div>
      ) : items.length > 0 ? (
        <div className="items-grid">
          {items.map(item => (
            <div key={item._id} className="item-card">
              <h3>{item.name}</h3>
              <p className="description">{item.description}</p>
              <p className="price">₹{item.price}</p>
              <button 
                className="add-btn"
                onClick={() => handleAddToCart(item)}
              >
                Add to Cart
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="no-items">
          <p>No items available in this category</p>
        </div>
      )}
    </div>
  );
};

export default Menu;