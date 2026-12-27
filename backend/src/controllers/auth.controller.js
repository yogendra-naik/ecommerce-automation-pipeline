import { asyncHandler } from '../utils/asyncHandler.js';
import {
  getUserProfile,
  loginUser,
  registerUser,
  revokeToken,
  updateProfile,
} from '../services/auth.service.js';

export const register = asyncHandler(async (req, res) => {
  const { user, token } = await registerUser(req.body);
  res.status(201).json({
    success: true,
    data: { user, token },
  });
});

export const login = asyncHandler(async (req, res) => {
  const { user, token } = await loginUser(req.body);
  res.status(200).json({
    success: true,
    data: { user, token },
  });
});

export const getProfile = asyncHandler(async (req, res) => {
  const user = await getUserProfile(req.user.id);
  res.status(200).json({
    success: true,
    data: { user },
  });
});

export const updateMyProfile = asyncHandler(async (req, res) => {
  const user = await updateProfile(req.user.id, req.body);
  res.status(200).json({
    success: true,
    data: { user },
  });
});

export const logout = asyncHandler(async (req, res) => {
  revokeToken(req.token);
  res.status(200).json({
    success: true,
    message: 'Logged out successfully',
  });
});
