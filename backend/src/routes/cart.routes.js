import { Router } from 'express';
import {
  addCartItem,
  deleteCartItem,
  editCartItem,
  emptyCart,
  fetchCart,
} from '../controllers/cart.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.js';
import {
  addCartItemSchema,
  updateCartItemSchema,
} from '../validators/cart.validator.js';

const router = Router();

router.use(authenticate);

router.get('/', fetchCart);
router.post('/items', validate(addCartItemSchema), addCartItem);
router.put('/items/:id', validate(updateCartItemSchema), editCartItem);
router.delete('/items/:id', deleteCartItem);
router.delete('/', emptyCart);

export default router;
