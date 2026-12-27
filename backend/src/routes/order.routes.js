import { Router } from 'express';
import {
  cancelOrder,
  createOrder,
  getOrder,
  listMyOrders,
} from '../controllers/order.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.js';
import { createOrderSchema } from '../validators/order.validator.js';

const router = Router();

router.use(authenticate);

router.post('/', validate(createOrderSchema), createOrder);
router.get('/', listMyOrders);
router.get('/:id', getOrder);
router.patch('/:id/cancel', cancelOrder);

export default router;
