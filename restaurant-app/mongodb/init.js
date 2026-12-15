// Initialize MongoDB with sample data
db.createUser({
  user: "restaurant_user",
  pwd: "restaurant_password",
  roles: [
    { role: "readWrite", db: "restaurant_db" },
    { role: "dbAdmin", db: "restaurant_db" }
  ]
});

// Switch to restaurant database
db = db.getSiblingDB('restaurant_db');

// Create collections
db.createCollection('orders');
db.createCollection('menu');
db.createCollection('tables');
db.createCollection('bills');

// Insert sample menu items
db.menu.insertMany([
  {
    name: "Margherita Pizza",
    description: "Classic pizza with tomato sauce and mozzarella",
    price: 12.99,
    category: "Pizza",
    available: true,
    preparationTime: 20
  },
  {
    name: "Garlic Bread",
    description: "Freshly baked bread with garlic butter",
    price: 5.99,
    category: "Appetizer",
    available: true,
    preparationTime: 10
  },
  {
    name: "Caesar Salad",
    description: "Fresh romaine lettuce with Caesar dressing",
    price: 8.99,
    category: "Salad",
    available: true,
    preparationTime: 15
  }
]);

// Insert sample tables
for (let i = 1; i <= 10; i++) {
  db.tables.insertOne({
    tableNumber: i,
    capacity: i <= 4 ? 2 : i <= 8 ? 4 : 6,
    status: "available",
    qrCode: \/api/tables/\/qr\
  });
}

print("✅ MongoDB initialization completed!");
