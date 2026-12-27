import { Router } from 'express';
import { createCategory, getCategories } from '../controllers/category.controller.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.js';
import { createCategorySchema } from '../validators/product.validator.js';

const router = Router();

router.get('/', getCategories);
router.post('/', authenticate, authorize('admin'), validate(createCategorySchema), createCategory);

export default router;
