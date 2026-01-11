const Category = require('../models/Category');
const MenuItem = require('../models/MenuItem');

const getCategories = async (req, res) => {
  try {
    const categories = await Category.find();
    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching categories' });
  }
};

const getMenuItems = async (req, res) => {
  try {
    const { categoryId } = req.query;
    const query = categoryId ? { category: categoryId } : {};
    const items = await MenuItem.find(query).populate('category');
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching menu items' });
  }
};

const addCategory = async (req, res) => {
  try {
    const { name, description } = req.body;
    const category = new Category({ name, description });
    await category.save();
    res.status(201).json(category);
  } catch (error) {
    res.status(500).json({ message: 'Error adding category' });
  }
};

const addMenuItem = async (req, res) => {
  try {
    const { name, category, price, description } = req.body;
    const item = new MenuItem({ name, category, price, description });
    await item.save();
    res.status(201).json(item);
  } catch (error) {
    res.status(500).json({ message: 'Error adding menu item' });
  }
};

module.exports = { getCategories, getMenuItems, addCategory, addMenuItem };