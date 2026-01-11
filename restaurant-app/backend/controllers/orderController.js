const Order = require('../models/Order');
const MenuItem = require('../models/MenuItem');

const createOrder = async (req, res) => {
  try {
    // Accept the new format: { customer: "<customer_id>", tableNumber: "T1", items: [{ item: "<menu_item_id>", quantity: 2 }] }
    const { customer, tableNumber, items } = req.body;
    
    // Use customer from body if provided, otherwise use authenticated user
    const customerId = customer || req.user.id;

    if (!tableNumber) {
      return res.status(400).json({ message: 'Table number is required' });
    }

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Items array is required and cannot be empty' });
    }

    // Fetch menu items to get prices and names
    const orderItems = [];
    let totalAmount = 0;

    for (const cartItem of items) {
      const { item: itemId, quantity } = cartItem;

      if (!itemId || !quantity || quantity <= 0) {
        return res.status(400).json({ message: 'Invalid item data. Each item must have item ID and quantity > 0' });
      }

      // Fetch menu item from database
      const menuItem = await MenuItem.findById(itemId);
      
      if (!menuItem) {
        return res.status(404).json({ message: `Menu item with ID ${itemId} not found` });
      }

      const subtotal = menuItem.price * quantity;
      totalAmount += subtotal;

      // Format item for order storage
      orderItems.push({
        itemId: menuItem._id,
        name: menuItem.name,
        price: menuItem.price,
        quantity: quantity,
        subtotal: subtotal
      });
    }

    // Create order with calculated total and status 'ordered'
    const order = new Order({
      customerId,
      tableNumber,
      items: orderItems,
      totalAmount: totalAmount,
      tax: 0,
      taxPercent: 5, // Default 5% GST
      discount: 0,
      status: 'ordered'
    });

    await order.save();
    
    // Populate order details for response
    const populatedOrder = await Order.findById(order._id)
      .populate('customerId', 'name email')
      .populate('items.itemId');

    res.status(201).json({ 
      message: 'Order created successfully', 
      order: populatedOrder 
    });
  } catch (error) {
    console.error('Error creating order:', error);
    res.status(500).json({ message: 'Error creating order', error: error.message });
  }
};

const getOrders = async (req, res) => {
  try {
    const customerId = req.user.id;
    const orders = await Order.find({ customerId })
      .sort({ orderDate: -1 })
      .populate('items.itemId');
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching orders', error: error.message });
  }
};

const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .sort({ orderDate: -1 })
      .populate('customerId', 'name email')
      .populate('items.itemId');
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching orders', error: error.message });
  }
};

const getActiveOrders = async (req, res) => {
  try {
    // Get orders that are not yet billed
    const orders = await Order.find({ status: { $ne: 'billed' } })
      .sort({ orderDate: -1 })
      .populate('customerId', 'name email')
      .populate('items.itemId');
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching active orders', error: error.message });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status } = req.body;

    const allowedStatuses = ['ordered', 'preparing', 'served', 'billed'];
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status. Must be one of: ' + allowedStatuses.join(', ') });
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    order.status = status;
    if (status === 'billed') {
      order.billedDate = new Date();
    }
    await order.save();

    const populatedOrder = await Order.findById(orderId)
      .populate('customerId', 'name email')
      .populate('items.itemId');

    res.json({ message: 'Order status updated', order: populatedOrder });
  } catch (error) {
    res.status(500).json({ message: 'Error updating order status', error: error.message });
  }
};

const generateInvoice = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { taxPercent = 5, discount = 0 } = req.body;

    const order = await Order.findById(orderId)
      .populate('customerId', 'name email')
      .populate('items.itemId');

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Calculate tax and final total
    const subtotal = order.totalAmount;
    const taxAmount = (subtotal * taxPercent) / 100;
    const finalTotal = subtotal + taxAmount - discount;

    // Generate invoice number if not exists
    if (!order.invoiceNumber) {
      const invoiceCount = await Order.countDocuments({ invoiceNumber: { $exists: true } });
      order.invoiceNumber = `INV-${Date.now()}-${invoiceCount + 1}`;
    }

    // Update order with invoice details
    order.tax = taxAmount;
    order.taxPercent = taxPercent;
    order.discount = discount;
    order.totalAmount = finalTotal;
    order.status = 'billed';
    order.billedDate = new Date();
    await order.save();

    const invoice = {
      invoiceNumber: order.invoiceNumber,
      orderDate: order.orderDate,
      billedDate: order.billedDate,
      tableNumber: order.tableNumber,
      customer: {
        name: order.customerId.name,
        email: order.customerId.email
      },
      items: order.items,
      subtotal: subtotal,
      taxPercent: taxPercent,
      tax: taxAmount,
      discount: discount,
      total: finalTotal
    };

    res.json({ message: 'Invoice generated successfully', invoice });
  } catch (error) {
    res.status(500).json({ message: 'Error generating invoice', error: error.message });
  }
};

const getOrderById = async (req, res) => {
  try {
    const { orderId } = req.params;
    const order = await Order.findById(orderId)
      .populate('customerId', 'name email')
      .populate('items.itemId');
    
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    res.json(order);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching order', error: error.message });
  }
};

module.exports = { 
  createOrder, 
  getOrders, 
  getAllOrders, 
  getActiveOrders,
  updateOrderStatus,
  generateInvoice,
  getOrderById
};