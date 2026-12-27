import { asyncHandler } from '../utils/asyncHandler.js';
import {
  addProduct,
  editProduct,
  getProductById,
  getProducts,
  removeProduct,
} from '../services/product.service.js';

export const listProducts = asyncHandler(async (req, res) => {
  const result = await getProducts(req.query);
  res.status(200).json({
    success: true,
    data: result,
  });
});

export const getProduct = asyncHandler(async (req, res) => {
  const product = await getProductById(req.params.id);
  res.status(200).json({
    success: true,
    data: { product },
  });
});

export const createProduct = asyncHandler(async (req, res) => {
  const product = await addProduct(req.body);
  res.status(201).json({
    success: true,
    data: { product },
  });
});

export const updateProduct = asyncHandler(async (req, res) => {
  const product = await editProduct(req.params.id, req.body);
  res.status(200).json({
    success: true,
    data: { product },
  });
});

export const deleteProduct = asyncHandler(async (req, res) => {
  await removeProduct(req.params.id);
  res.status(200).json({
    success: true,
    message: 'Product deleted successfully',
  });
});
