const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

const deleteAllUsers = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    await User.deleteMany({});
    console.log('✅ All users deleted');
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

deleteAllUsers();