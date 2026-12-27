import { asyncHandler } from '../utils/asyncHandler.js';
import { listAllUsers } from '../repositories/user.repository.js';
import { listProducts } from '../repositories/product.repository.js';
import { getAdminDashboardMetrics } from '../repositories/order.repository.js';
import {
  getAllOrdersForAdmin,
  updateOrderStatusForAdmin,
} from '../services/order.service.js';

export const getDashboard = asyncHandler(async (_req, res) => {
  const metrics = await getAdminDashboardMetrics();
  res.status(200).json({
    success: true,
    data: { metrics },
  });
});

export const getUsers = asyncHandler(async (_req, res) => {
  const users = await listAllUsers();
  res.status(200).json({
    success: true,
    data: { users },
  });
});

export const getAdminProducts = asyncHandler(async (req, res) => {
  const result = await listProducts({
    page: Number(req.query.page) || 1,
    limit: Number(req.query.limit) || 20,
    includeInactive: true,
  });
  res.status(200).json({
    success: true,
    data: result,
  });
});

export const getAdminOrders = asyncHandler(async (_req, res) => {
  const orders = await getAllOrdersForAdmin();
  res.status(200).json({
    success: true,
    data: { orders },
  });
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const order = await updateOrderStatusForAdmin(
    Number(req.params.id),
    req.body.orderStatus
  );
  res.status(200).json({
    success: true,
    data: { order },
  });
});
