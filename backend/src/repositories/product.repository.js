import mongoose from 'mongoose';
import Product from '../models/Product.js';

const SORT_FIELD_MAP = {
  price: 'price',
  created_at: 'created_at',
  name: 'name',
};

function formatProduct(doc) {
  if (!doc) return null;
  const obj = doc.toObject ? doc.toObject() : { ...doc };
  if (obj.category_id && typeof obj.category_id === 'object' && obj.category_id.name) {
    obj.category_name = obj.category_id.name;
    obj.category_id = obj.category_id._id?.toString() || obj.category_id.id;
  } else {
    obj.category_name = obj.category_name || null;
    if (obj.category_id) {
      obj.category_id = obj.category_id.toString();
    }
  }
  return obj;
}

export async function listProducts(filters) {
  const {
    page = 1,
    limit = 12,
    search,
    categoryId,
    minPrice,
    maxPrice,
    inStock,
    sortBy = 'created_at',
    sortOrder = 'desc',
    includeInactive = false,
  } = filters;

  const query = {};

  if (!includeInactive) {
    query.is_active = true;
  }
  if (search) {
    query.name = { $regex: search, $options: 'i' };
  }
  if (categoryId !== undefined && mongoose.Types.ObjectId.isValid(categoryId)) {
    query.category_id = categoryId;
  }
  if (minPrice !== undefined || maxPrice !== undefined) {
    query.price = {};
    if (minPrice !== undefined) query.price.$gte = Number(minPrice);
    if (maxPrice !== undefined) query.price.$lte = Number(maxPrice);
  }
  if (inStock === 'true') {
    query.stock_quantity = { $gt: 0 };
  } else if (inStock === 'false') {
    query.stock_quantity = 0;
  }

  const sortField = SORT_FIELD_MAP[sortBy] || 'created_at';
  const order = sortOrder.toLowerCase() === 'asc' ? 1 : -1;
  const skip = (page - 1) * limit;

  const [total, docs] = await Promise.all([
    Product.countDocuments(query),
    Product.find(query)
      .populate('category_id', 'name')
      .sort({ [sortField]: order })
      .skip(skip)
      .limit(limit),
  ]);

  return {
    items: docs.map(formatProduct),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
}

export async function findProductById(id) {
  if (!mongoose.Types.ObjectId.isValid(id)) return null;
  const doc = await Product.findById(id).populate('category_id', 'name');
  return formatProduct(doc);
}

export async function createProduct({
  name,
  description,
  price,
  discountPercentage,
  stockQuantity,
  categoryId,
  imageUrl,
  isActive,
}) {
  const doc = await Product.create({
    name,
    description: description || null,
    price,
    discount_percentage: discountPercentage ?? 0,
    stock_quantity: stockQuantity,
    category_id: categoryId ?? null,
    image_url: imageUrl || null,
    is_active: isActive ?? true,
  });
  return doc.toObject();
}

export async function updateProduct(id, payload) {
  if (!mongoose.Types.ObjectId.isValid(id)) return null;

  const fieldMap = {
    name: 'name',
    description: 'description',
    price: 'price',
    discountPercentage: 'discount_percentage',
    stockQuantity: 'stock_quantity',
    categoryId: 'category_id',
    imageUrl: 'image_url',
    isActive: 'is_active',
  };

  const update = {};
  for (const [key, field] of Object.entries(fieldMap)) {
    if (payload[key] !== undefined) {
      update[field] = payload[key];
    }
  }

  const doc = await Product.findByIdAndUpdate(
    id,
    { $set: update },
    { new: true, runValidators: true }
  );
  return doc ? doc.toObject() : null;
}

export async function deleteProduct(id) {
  if (!mongoose.Types.ObjectId.isValid(id)) return null;
  const doc = await Product.findByIdAndDelete(id);
  return doc ? { id: doc._id.toString() } : null;
}
