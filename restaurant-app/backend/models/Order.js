const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tableNumber: { type: String, required: true },
  items: [
    {
      itemId: { type: mongoose.Schema.Types.ObjectId, ref: 'MenuItem' },
      name: String,
      price: Number,
      quantity: Number,
      subtotal: Number
    }
  ],
  totalAmount: { type: Number, required: true },
  tax: { type: Number, default: 0 },
  taxPercent: { type: Number, default: 5 }, // GST percentage
  discount: { type: Number, default: 0 },
  status: { 
    type: String, 
    enum: ['ordered', 'preparing', 'served', 'billed'], 
    default: 'ordered' 
  },
  invoiceNumber: { type: String, unique: true, sparse: true },
  orderDate: { type: Date, default: Date.now },
  billedDate: { type: Date }
});

module.exports = mongoose.model('Order', orderSchema);