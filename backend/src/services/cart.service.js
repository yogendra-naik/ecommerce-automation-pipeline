import { AppError } from '../utils/AppError.js';
import { findProductById } from '../repositories/product.repository.js';
import {
  clearCartItems,
  deleteCartItem,
  findCartItemById,
  findCartItemByProduct,
  getCartItemsWithProducts,
  getOrCreateCart,
  updateCartItemQuantity,
  upsertCartItem,
} from '../repositories/cart.repository.js';

function calculateEffectiveUnitPrice(price, discountPercentage) {
  const numericPrice = Number(price);
  const discount = Number(discountPercentage || 0);
  return Number((numericPrice * (1 - discount / 100)).toFixed(2));
}

function formatCartResponse(cart, items) {
  let subtotal = 0;
  const formattedItems = items.map((item) => {
    const unitPrice = calculateEffectiveUnitPrice(item.price, item.discount_percentage);
    const lineTotal = Number((unitPrice * item.quantity).toFixed(2));
    subtotal += lineTotal;
    return {
      id: item.id,
      productId: item.product_id,
      name: item.name,
      quantity: item.quantity,
      unitPrice,
      lineTotal,
      stockQuantity: item.stock_quantity,
      isActive: item.is_active,
      imageUrl: item.image_url,
    };
  });

  return {
    id: cart.id,
    userId: cart.user_id,
    items: formattedItems,
    totalAmount: Number(subtotal.toFixed(2)),
  };
}

export async function getCart(userId) {
  const cart = await getOrCreateCart(userId);
  const items = await getCartItemsWithProducts(cart.id);
  return formatCartResponse(cart, items);
}

export async function addItemToCart(userId, { productId, quantity }) {
  const product = await findProductById(productId);
  if (!product || !product.is_active) {
    throw new AppError('Product is not available', 404);
  }

  const cart = await getOrCreateCart(userId);
  const existingItem = await findCartItemByProduct(cart.id, productId);
  const newQuantity = existingItem ? existingItem.quantity + quantity : quantity;

  if (product.stock_quantity < newQuantity) {
    throw new AppError('Requested quantity exceeds available stock', 400);
  }

  await upsertCartItem(cart.id, productId, newQuantity);
  return getCart(userId);
}

export async function updateCartItem(userId, itemId, { quantity }) {
  const cart = await getOrCreateCart(userId);
  const existingItem = await findCartItemById(itemId, cart.id);
  if (!existingItem) {
    throw new AppError('Cart item not found', 404);
  }

  const product = await findProductById(existingItem.product_id);
  if (!product || !product.is_active) {
    throw new AppError('Product is no longer available', 400);
  }
  if (product.stock_quantity < quantity) {
    throw new AppError('Requested quantity exceeds available stock', 400);
  }

  await updateCartItemQuantity(itemId, cart.id, quantity);
  return getCart(userId);
}

export async function removeCartItem(userId, itemId) {
  const cart = await getOrCreateCart(userId);
  const deleted = await deleteCartItem(itemId, cart.id);
  if (!deleted) {
    throw new AppError('Cart item not found', 404);
  }
  return getCart(userId);
}

export async function clearCart(userId) {
  const cart = await getOrCreateCart(userId);
  await clearCartItems(cart.id);
  return getCart(userId);
}
