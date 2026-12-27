import mongoose from 'mongoose';
import User from '../models/User.js';

const SAFE_USER_PROJECTION = '-password_hash';

export async function findUserByEmail(email) {
  const user = await User.findOne({ email: email.toLowerCase() });
  return user ? user.toObject() : null;
}

export async function findUserById(id) {
  if (!mongoose.Types.ObjectId.isValid(id)) return null;
  const user = await User.findById(id).select(SAFE_USER_PROJECTION);
  return user ? user.toObject() : null;
}

export async function createUser({ fullName, email, passwordHash, phone }) {
  const user = await User.create({
    full_name: fullName,
    email: email.toLowerCase(),
    password_hash: passwordHash,
    phone: phone || null,
    role: 'customer',
  });
  const obj = user.toObject();
  delete obj.password_hash;
  return obj;
}

export async function updateUserProfile(id, { fullName, phone }) {
  if (!mongoose.Types.ObjectId.isValid(id)) return null;
  const update = {};
  if (fullName !== undefined) update.full_name = fullName;
  if (phone !== undefined) update.phone = phone;

  const user = await User.findByIdAndUpdate(
    id,
    { $set: update },
    { new: true, runValidators: true }
  ).select(SAFE_USER_PROJECTION);

  return user ? user.toObject() : null;
}

export async function listAllUsers() {
  const users = await User.find({})
    .select(SAFE_USER_PROJECTION)
    .sort({ created_at: -1 });
  return users.map((u) => u.toObject());
}
