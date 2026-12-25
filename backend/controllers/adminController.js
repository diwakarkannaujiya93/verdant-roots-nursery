import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';

export const getDashboardStats = asyncHandler(async (req, res) => {
  const [
    totalProducts,
    totalCustomers,
    totalOrders,
    pendingOrders,
    deliveredOrders,
    revenueAgg,
    monthlyAgg,
    lowStockProducts,
    recentOrders,
  ] = await Promise.all([
    Product.countDocuments(),
    User.countDocuments({ role: 'customer' }),
    Order.countDocuments(),
    Order.countDocuments({ orderStatus: { $in: ['Order Placed', 'Confirmed', 'Processing'] } }),
    Order.countDocuments({ orderStatus: 'Delivered' }),
    Order.aggregate([
      { $match: { orderStatus: { $ne: 'Cancelled' } } },
      { $group: { _id: null, totalRevenue: { $sum: '$totalAmount' } } },
    ]),
    Order.aggregate([
      { $match: { orderStatus: { $ne: 'Cancelled' } } },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          revenue: { $sum: '$totalAmount' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 12 },
    ]),
    Product.find({ stock: { $lte: 5 }, isActive: true })
      .select('name stock price category images')
      .populate('category', 'name')
      .sort({ stock: 1 })
      .limit(8),
    Order.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(6),
  ]);

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthlyRevenue = monthlyAgg.map((m) => ({
    label: `${monthNames[m._id.month - 1]} ${m._id.year}`,
    revenue: m.revenue,
    orders: m.orders,
  }));

  res.status(200).json({
    success: true,
    stats: {
      totalRevenue: revenueAgg[0]?.totalRevenue || 0,
      totalOrders,
      totalCustomers,
      totalProducts,
      pendingOrders,
      deliveredOrders,
    },
    monthlyRevenue,
    lowStockProducts,
    recentOrders,
  });
});
