import mongoose from 'mongoose';
import Order from '../models/Order.js';
import OrderItem from '../models/OrderItem.js';
import Payment from '../models/Payment.js';
import User from '../models/User.js';
import Product from '../models/Product.js';

export async function listOrdersByUser(userId) {
  const orders = await Order.find({ user_id: userId }).sort({ created_at: -1 });
  return orders.map((o) => o.toObject());
}

export async function findOrderById(orderId) {
  if (!mongoose.Types.ObjectId.isValid(orderId)) return null;
  const order = await Order.findById(orderId);
  if (!order) return null;

  const [items, payments] = await Promise.all([
    OrderItem.find({ order_id: orderId }).populate('product_id', 'name'),
    Payment.find({ order_id: orderId }).sort({ created_at: -1 }),
  ]);

  return {
    ...order.toObject(),
    items: items.map((oi) => {
      const obj = oi.toObject();
      obj.product_name = oi.product_id?.name || null;
      obj.product_id = oi.product_id?._id?.toString() || oi.product_id?.toString();
      return obj;
    }),
    payments: payments.map((p) => p.toObject()),
  };
}

export async function listAllOrders() {
  const orders = await Order.find({})
    .populate('user_id', 'full_name email')
    .sort({ created_at: -1 });

  return orders.map((o) => {
    const obj = o.toObject();
    obj.customer_name = o.user_id?.full_name || null;
    obj.customer_email = o.user_id?.email || null;
    obj.user_id = o.user_id?._id?.toString() || o.user_id?.toString();
    return obj;
  });
}

export async function updateOrderStatusById(orderId, orderStatus) {
  if (!mongoose.Types.ObjectId.isValid(orderId)) return null;
  const order = await Order.findByIdAndUpdate(
    orderId,
    { $set: { order_status: orderStatus } },
    { new: true, runValidators: true }
  );
  return order ? order.toObject() : null;
}

export async function getAdminDashboardMetrics() {
  const [
    revenueAgg,
    totalOrders,
    totalCustomers,
    totalActiveProducts,
    recentOrdersDocs,
    topProductsAgg,
  ] = await Promise.all([
    Order.aggregate([
      { $match: { payment_status: 'paid', order_status: { $ne: 'cancelled' } } },
      { $group: { _id: null, total_revenue: { $sum: '$total_amount' } } },
    ]),
    Order.countDocuments({}),
    User.countDocuments({ role: 'customer' }),
    Product.countDocuments({ is_active: true }),
    Order.find({})
      .populate('user_id', 'full_name')
      .sort({ created_at: -1 })
      .limit(5),
    OrderItem.aggregate([
      {
        $lookup: {
          from: 'orders',
          localField: 'order_id',
          foreignField: '_id',
          as: 'order',
        },
      },
      { $unwind: '$order' },
      { $match: { 'order.order_status': { $ne: 'cancelled' } } },
      {
        $group: {
          _id: '$product_id',
          total_sold: { $sum: '$quantity' },
          total_revenue: { $sum: '$subtotal' },
        },
      },
      { $sort: { total_sold: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: 'products',
          localField: '_id',
          foreignField: '_id',
          as: 'product',
        },
      },
      { $unwind: '$product' },
      {
        $project: {
          _id: 0,
          id: { $toString: '$_id' },
          name: '$product.name',
          total_sold: 1,
          total_revenue: 1,
        },
      },
    ]),
  ]);

  const recentOrders = recentOrdersDocs.map((o) => ({
    id: o._id.toString(),
    total_amount: o.total_amount,
    order_status: o.order_status,
    payment_status: o.payment_status,
    created_at: o.created_at,
    customer_name: o.user_id?.full_name || null,
  }));

  return {
    totalRevenue: Number((revenueAgg[0]?.total_revenue || 0).toFixed(2)),
    totalOrders,
    totalCustomers,
    totalActiveProducts,
    recentOrders,
    topSellingProducts: topProductsAgg,
  };
}
