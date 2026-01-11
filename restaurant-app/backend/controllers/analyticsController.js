const Order = require('../models/Order');
const MenuItem = require('../models/MenuItem');
const Category = require('../models/Category');

// Get total sales
const getTotalSales = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    let matchQuery = { status: 'billed' };
    if (startDate || endDate) {
      matchQuery.orderDate = {};
      if (startDate) matchQuery.orderDate.$gte = new Date(startDate);
      if (endDate) matchQuery.orderDate.$lte = new Date(endDate);
    }

    const result = await Order.aggregate([
      { $match: matchQuery },
      { $group: { _id: null, totalSales: { $sum: '$totalAmount' }, orderCount: { $sum: 1 } } }
    ]);

    res.json({
      totalSales: result[0]?.totalSales || 0,
      orderCount: result[0]?.orderCount || 0
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching total sales', error: error.message });
  }
};

// Get most ordered items
const getTopSellingItems = async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    
    const result = await Order.aggregate([
      { $match: { status: 'billed' } },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.itemId',
          name: { $first: '$items.name' },
          totalQuantity: { $sum: '$items.quantity' },
          totalRevenue: { $sum: '$items.subtotal' }
        }
      },
      { $sort: { totalQuantity: -1 } },
      { $limit: parseInt(limit) }
    ]);

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching top selling items', error: error.message });
  }
};

// Get most frequently ordered category
const getTopCategories = async (req, res) => {
  try {
    const result = await Order.aggregate([
      { $match: { status: 'billed' } },
      { $unwind: '$items' },
      {
        $lookup: {
          from: 'menuitems',
          localField: 'items.itemId',
          foreignField: '_id',
          as: 'menuItem'
        }
      },
      { $unwind: '$menuItem' },
      {
        $lookup: {
          from: 'categories',
          localField: 'menuItem.category',
          foreignField: '_id',
          as: 'category'
        }
      },
      { $unwind: '$category' },
      {
        $group: {
          _id: '$category._id',
          categoryName: { $first: '$category.name' },
          totalOrders: { $sum: 1 },
          totalQuantity: { $sum: '$items.quantity' }
        }
      },
      { $sort: { totalOrders: -1 } }
    ]);

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching top categories', error: error.message });
  }
};

// Get daily revenue trends
const getDailyRevenue = async (req, res) => {
  try {
    const { days = 30 } = req.query;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    const result = await Order.aggregate([
      {
        $match: {
          status: 'billed',
          orderDate: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$orderDate' }
          },
          revenue: { $sum: '$totalAmount' },
          orderCount: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching daily revenue', error: error.message });
  }
};

// Get monthly revenue trends
const getMonthlyRevenue = async (req, res) => {
  try {
    const { months = 12 } = req.query;
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - parseInt(months));

    const result = await Order.aggregate([
      {
        $match: {
          status: 'billed',
          orderDate: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m', date: '$orderDate' }
          },
          revenue: { $sum: '$totalAmount' },
          orderCount: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching monthly revenue', error: error.message });
  }
};

// Get item counts (how many times each item was ordered)
const getItemCounts = async (req, res) => {
  try {
    const result = await Order.aggregate([
      { $match: { status: 'billed' } },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.itemId',
          name: { $first: '$items.name' },
          count: { $sum: '$items.quantity' },
          revenue: { $sum: '$items.subtotal' }
        }
      },
      { $sort: { count: -1 } }
    ]);

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching item counts', error: error.message });
  }
};

module.exports = {
  getTotalSales,
  getTopSellingItems,
  getTopCategories,
  getDailyRevenue,
  getMonthlyRevenue,
  getItemCounts
};

