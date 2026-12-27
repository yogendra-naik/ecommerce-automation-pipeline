import { AppError } from '../utils/AppError.js';
import {
  createProduct,
  deleteProduct,
  findProductById,
  listProducts,
  updateProduct,
} from '../repositories/product.repository.js';

export async function getProducts(filters) {
  return listProducts(filters);
}

export async function getProductById(id) {
  const product = await findProductById(id);
  if (!product) {
    throw new AppError('Product not found', 404);
  }
  return product;
}

export async function addProduct(payload) {
  return createProduct(payload);
}

export async function editProduct(id, payload) {
  const updated = await updateProduct(id, payload);
  if (!updated) {
    throw new AppError('Product not found', 404);
  }
  return updated;
}

export async function removeProduct(id) {
  const deleted = await deleteProduct(id);
  if (!deleted) {
    throw new AppError('Product not found', 404);
  }
  return deleted;
}
