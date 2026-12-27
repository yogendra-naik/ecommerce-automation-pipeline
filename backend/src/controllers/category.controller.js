import { asyncHandler } from '../utils/asyncHandler.js';
import { addCategory, getAllCategories } from '../services/category.service.js';

export const getCategories = asyncHandler(async (_req, res) => {
  const categories = await getAllCategories();
  res.status(200).json({
    success: true,
    data: { categories },
  });
});

export const createCategory = asyncHandler(async (req, res) => {
  const category = await addCategory(req.body);
  res.status(201).json({
    success: true,
    data: { category },
  });
});
