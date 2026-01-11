const mongoose = require('mongoose');
const Category = require('./models/Category');
const MenuItem = require('./models/MenuItem');
require('dotenv').config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    
    // Clear existing data
    await Category.deleteMany({});
    await MenuItem.deleteMany({});
    
    console.log('🌱 Seeding data...');
    
    // Create Categories
    const biryani = await Category.create({
      name: 'Biryani',
      description: 'Aromatic fragrant rice dishes'
    });
    
    const curries = await Category.create({
      name: 'Curries',
      description: 'Delicious curry preparations'
    });
    
    const breads = await Category.create({
      name: 'Breads',
      description: 'Freshly made breads'
    });
    
    const beverages = await Category.create({
      name: 'Beverages',
      description: 'Cold and hot drinks'
    });
    
    const desserts = await Category.create({
      name: 'Desserts',
      description: 'Sweet treats'
    });
    
    // Create Menu Items
    const items = [
      // Biryani
      { name: 'Chicken Biryani', category: biryani._id, price: 250, description: 'Spiced basmati rice with tender chicken' },
      { name: 'Mutton Biryani', category: biryani._id, price: 300, description: 'Premium mutton biryani' },
      { name: 'Fish Biryani', category: biryani._id, price: 280, description: 'Fresh fish biryani' },
      
      // Curries
      { name: 'Butter Chicken', category: curries._id, price: 280, description: 'Creamy tomato based chicken curry' },
      { name: 'Paneer Tikka Masala', category: curries._id, price: 240, description: 'Cottage cheese in spiced sauce' },
      { name: 'Chole Bhature', category: curries._id, price: 150, description: 'Chickpea curry with bread' },
      
      // Breads
      { name: 'Naan', category: breads._id, price: 40, description: 'Traditional tandoori bread' },
      { name: 'Roti', category: breads._id, price: 20, description: 'Whole wheat flatbread' },
      { name: 'Kulcha', category: breads._id, price: 50, description: 'Stuffed flatbread' },
      
      // Beverages
      { name: 'Coke', category: beverages._id, price: 50, description: '250ml cold drink' },
      { name: 'Lassi', category: beverages._id, price: 60, description: 'Traditional yogurt drink' },
      { name: 'Mango Juice', category: beverages._id, price: 80, description: 'Fresh mango juice' },
      
      // Desserts
      { name: 'Gulab Jamun', category: desserts._id, price: 100, description: 'Soft milk solids in sugar syrup' },
      { name: 'Kheer', category: desserts._id, price: 90, description: 'Rice pudding with dry fruits' },
    ];
    
    await MenuItem.insertMany(items);
    
    console.log('✅ Data seeded successfully!');
    console.log('5 Categories added');
    console.log('14 Menu Items added');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding data:', error);
    process.exit(1);
  }
};

seedData();

