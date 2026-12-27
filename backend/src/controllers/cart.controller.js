import { asyncHandler } from '../utils/asyncHandler.js';
import {
  addItemToCart,
  clearCart,
  getCart,
  removeCartItem,
  updateCartItem,
} from '../services/cart.service.js';

export const fetchCart = asyncHandler(async (req, res) => {
  const cart = await getCart(req.user.id);
  res.status(200).json({ success: true, data: { cart } });
});

export const addCartItem = asyncHandler(async (req, res) => {
  const cart = await addItemToCart(req.user.id, req.body);
  res.status(201).json({ success: true, data: { cart } });
});

export const editCartItem = asyncHandler(async (req, res) => {
  const cart = await updateCartItem(req.user.id, Number(req.params.id), req.body);
  res.status(200).json({ success: true, data: { cart } });
});

export const deleteCartItem = asyncHandler(async (req, res) => {
  const cart = await removeCartItem(req.user.id, Number(req.params.id));
  res.status(200).json({ success: true, data: { cart } });
});

export const emptyCart = asyncHandler(async (req, res) => {
  const cart = await clearCart(req.user.id);
  res.status(200).json({ success: true, data: { cart } });
});
