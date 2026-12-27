import mongoose from 'mongoose';
import Cart from '../models/Cart.js';
import CartItem from '../models/CartItem.js';

export async function getOrCreateCart(userId) {
  let cart = await Cart.findOne({ user_id: userId });
  if (!cart) {
    cart = await Cart.create({ user_id: userId });
  }
  return cart.toObject();
}

export async function getCartItemsWithProducts(cartId) {
  const items = await CartItem.find({ cart_id: cartId })
    .populate('product_id', 'name price discount_percentage stock_quantity is_active image_url')
    .sort({ _id: 1 });

  return items
    .filter((item) => item.product_id)
    .map((item) => {
      const p = item.product_id;
      return {
        id: item._id.toString(),
        cart_id: item.cart_id.toString(),
        product_id: p._id.toString(),
        quantity: item.quantity,
        name: p.name,
        price: p.price,
        discount_percentage: p.discount_percentage,
        stock_quantity: p.stock_quantity,
        is_active: p.is_active,
        image_url: p.image_url,
      };
    });
}

export async function findCartItemById(itemId, cartId) {
  if (!mongoose.Types.ObjectId.isValid(itemId)) return null;
  const item = await CartItem.findOne({ _id: itemId, cart_id: cartId });
  return item ? item.toObject() : null;
}

export async function findCartItemByProduct(cartId, productId) {
  if (!mongoose.Types.ObjectId.isValid(productId)) return null;
  const item = await CartItem.findOne({ cart_id: cartId, product_id: productId });
  return item ? item.toObject() : null;
}

export async function upsertCartItem(cartId, productId, quantity) {
  const item = await CartItem.findOneAndUpdate(
    { cart_id: cartId, product_id: productId },
    { $set: { quantity } },
    { new: true, upsert: true, runValidators: true }
  );
  return item.toObject();
}

export async function updateCartItemQuantity(itemId, cartId, quantity) {
  if (!mongoose.Types.ObjectId.isValid(itemId)) return null;
  const item = await CartItem.findOneAndUpdate(
    { _id: itemId, cart_id: cartId },
    { $set: { quantity } },
    { new: true, runValidators: true }
  );
  return item ? item.toObject() : null;
}

export async function deleteCartItem(itemId, cartId) {
  if (!mongoose.Types.ObjectId.isValid(itemId)) return null;
  const item = await CartItem.findOneAndDelete({ _id: itemId, cart_id: cartId });
  return item ? { id: item._id.toString() } : null;
}

export async function clearCartItems(cartId) {
  await CartItem.deleteMany({ cart_id: cartId });
}
