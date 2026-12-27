import { asyncHandler } from '../utils/asyncHandler.js';
import {
  cancelUserOrder,
  createOrderFromCart,
  getOrderDetails,
  getUserOrders,
} from '../services/order.service.js';

export const createOrder = asyncHandler(async (req, res) => {
  const order = await createOrderFromCart(req.user.id, req.body);
  res.status(201).json({
    success: true,
    data: { order },
  });
});

export const listMyOrders = asyncHandler(async (req, res) => {
  const orders = await getUserOrders(req.user.id);
  res.status(200).json({
    success: true,
    data: { orders },
  });
});

export const getOrder = asyncHandler(async (req, res) => {
  const order = await getOrderDetails(
    Number(req.params.id),
    req.user.id,
    req.user.role
  );
  res.status(200).json({
    success: true,
    data: { order },
  });
});

export const cancelOrder = asyncHandler(async (req, res) => {
  const order = await cancelUserOrder(Number(req.params.id), req.user.id);
  res.status(200).json({
    success: true,
    data: { order },
  });
});
