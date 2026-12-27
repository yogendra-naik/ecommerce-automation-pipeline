import {
  createCategory,
  listCategories,
} from '../repositories/category.repository.js';

export async function getAllCategories() {
  return listCategories();
}

export async function addCategory(payload) {
  return createCategory(payload);
}
