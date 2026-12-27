import { Router } from 'express';
import {
  getAdminOrders,
  getAdminProducts,
  getDashboard,
  getUsers,
  updateOrderStatus,
} from '../controllers/admin.controller.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.js';
import { updateOrderStatusSchema } from '../validators/order.validator.js';

const router = Router();

router.use(authenticate, authorize('admin'));

router.get('/dashboard', getDashboard);
router.get('/users', getUsers);
router.get('/products', getAdminProducts);
router.get('/orders', getAdminOrders);
router.patch('/orders/:id/status', validate(updateOrderStatusSchema), updateOrderStatus);

export default router;
