import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import env from '../config/env.js';
import { AppError } from '../utils/AppError.js';
import {
  createUser,
  findUserByEmail,
  findUserById,
  updateUserProfile,
} from '../repositories/user.repository.js';

// In-memory token revocation list for logout support (per-instance; use Redis in multi-instance prod)
const revokedTokens = new Set();

export function revokeToken(token) {
  if (token) {
    revokedTokens.add(token);
  }
}

export function isTokenRevoked(token) {
  return revokedTokens.has(token);
}

function signAccessToken(user) {
  return jwt.sign(
    { sub: user.id, email: user.email, role: user.role },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

export async function registerUser({ fullName, email, password, phone }) {
  const existing = await findUserByEmail(email);
  if (existing) {
    throw new AppError('Email is already registered', 409);
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await createUser({ fullName, email, passwordHash, phone });
  const token = signAccessToken(user);

  return { user, token };
}

export async function loginUser({ email, password }) {
  const userWithHash = await findUserByEmail(email);
  if (!userWithHash) {
    throw new AppError('Invalid email or password', 401);
  }

  const isMatch = await bcrypt.compare(password, userWithHash.password_hash);
  if (!isMatch) {
    throw new AppError('Invalid email or password', 401);
  }

  const { password_hash: _removed, ...user } = userWithHash;
  const token = signAccessToken(user);

  return { user, token };
}

export async function getUserProfile(userId) {
  const user = await findUserById(userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }
  return user;
}

export async function updateProfile(userId, payload) {
  const updated = await updateUserProfile(userId, payload);
  if (!updated) {
    throw new AppError('User not found', 404);
  }
  return updated;
}
