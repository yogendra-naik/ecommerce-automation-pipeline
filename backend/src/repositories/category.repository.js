import Category from '../models/Category.js';

export async function listCategories() {
  const categories = await Category.find({}).sort({ name: 1 });
  return categories.map((c) => c.toObject());
}

export async function createCategory({ name, description }) {
  const category = await Category.create({
    name,
    description: description || null,
  });
  return category.toObject();
}
