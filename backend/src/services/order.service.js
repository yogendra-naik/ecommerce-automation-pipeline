import crypto from 'node:crypto';
import mongoose from 'mongoose';
import Cart from '../models/Cart.js';
import CartItem from '../models/CartItem.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import OrderItem from '../models/OrderItem.js';
import Payment from '../models/Payment.js';
import { AppError } from '../utils/AppError.js';
import {
  findOrderById,
  listAllOrders,
  listOrdersByUser,
  updateOrderStatusById,
} from '../repositories/order.repository.js';

function calculateUnitPrice(price, discountPercentage) {
  return Number((Number(price) * (1 - Number(discountPercentage || 0) / 100)).toFixed(2));
}

export async function createOrderFromCart(
  userId,
  { shippingAddress, paymentMethod, simulatePaymentFailure }
) {
  const session = await mongoose.startSession();
  let createdOrderId;

  try {
    await session.withTransaction(async () => {
      const cart = await Cart.findOne({ user_id: userId }).session(session);
      if (!cart) {
        throw new AppError('Your cart is empty', 400);
      }

      const cartItems = await CartItem.find({ cart_id: cart._id })
        .sort({ _id: 1 })
        .session(session);

      if (cartItems.length === 0) {
        throw new AppError('Your cart is empty', 400);
      }

      let totalAmount = 0;
      const preparedItems = [];

      for (const item of cartItems) {
        const product = await Product.findById(item.product_id).session(session);

        if (!product || !product.is_active) {
          throw new AppError(`Product #${item.product_id} is unavailable`, 400);
        }
        if (product.stock_quantity < item.quantity) {
          throw new AppError(`Insufficient stock for ${product.name}`, 400);
        }

        const unitPrice = calculateUnitPrice(product.price, product.discount_percentage);
        const subtotal = Number((unitPrice * item.quantity).toFixed(2));
        totalAmount += subtotal;

        preparedItems.push({
          productId: product._id,
          quantity: item.quantity,
          unitPrice,
          subtotal,
        });

        await Product.updateOne(
          { _id: product._id },
          { $inc: { stock_quantity: -item.quantity } },
          { session }
        );
      }

      totalAmount = Number(totalAmount.toFixed(2));

      const paymentStatus = simulatePaymentFailure ? 'failed' : 'paid';
      const orderStatus = simulatePaymentFailure ? 'pending' : 'confirmed';

      const [order] = await Order.create(
        [
          {
            user_id: userId,
            total_amount: totalAmount,
            order_status: orderStatus,
            payment_status: paymentStatus,
            shipping_address: shippingAddress,
          },
        ],
        { session }
      );

      createdOrderId = order._id.toString();

      await OrderItem.insertMany(
        preparedItems.map((item) => ({
          order_id: order._id,
          product_id: item.productId,
          quantity: item.quantity,
          unit_price: item.unitPrice,
          subtotal: item.subtotal,
        })),
        { session }
      );

      const paymentReference = `SIM-${crypto.randomUUID()}`;
      await Payment.create(
        [
          {
            order_id: order._id,
            payment_reference: paymentReference,
            amount: totalAmount,
            payment_status: paymentStatus,
            payment_method: paymentMethod,
          },
        ],
        { session }
      );

      await CartItem.deleteMany({ cart_id: cart._id }, { session });
    });

    return findOrderById(createdOrderId);
  } finally {
    await session.endSession();
  }
}

export async function getUserOrders(userId) {
  return listOrdersByUser(userId);
}

export async function getOrderDetails(orderId, userId, role) {
  const order = await findOrderById(orderId);
  if (!order) {
    throw new AppError('Order not found', 404);
  }
  if (role !== 'admin' && String(order.user_id) !== String(userId)) {
    throw new AppError('Forbidden: you do not have access to this order', 403);
  }
  return order;
}

export async function cancelUserOrder(orderId, userId) {
  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    throw new AppError('Order not found', 404);
  }

  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {
      const order = await Order.findById(orderId).session(session);

      if (!order) {
        throw new AppError('Order not found', 404);
      }
      if (String(order.user_id) !== String(userId)) {
        throw new AppError('Forbidden: you cannot cancel this order', 403);
      }
      if (!['pending', 'confirmed'].includes(order.order_status)) {
        throw new AppError(`Cannot cancel order with status '${order.order_status}'`, 400);
      }

      const items = await OrderItem.find({ order_id: orderId }).session(session);

      for (const item of items) {
        await Product.updateOne(
          { _id: item.product_id },
          { $inc: { stock_quantity: item.quantity } },
          { session }
        );
      }

      const newPaymentStatus = order.payment_status === 'paid' ? 'refunded' : order.payment_status;

      await Order.updateOne(
        { _id: orderId },
        { $set: { order_status: 'cancelled', payment_status: newPaymentStatus } },
        { session }
      );
    });

    return findOrderById(orderId);
  } finally {
    await session.endSession();
  }
}

export async function getAllOrdersForAdmin() {
  return listAllOrders();
}

export async function updateOrderStatusForAdmin(orderId, orderStatus) {
  const updated = await updateOrderStatusById(orderId, orderStatus);
  if (!updated) {
    throw new AppError('Order not found', 404);
  }
  return updated;
}
