import { User } from '../models/User.js';
import { AppError, asyncHandler } from '../utils/appError.js';
import { getPaginationParams } from '../utils/pagination.js';

function assertOwnerOrAdmin(req, targetUserId) {
  const isOwner = req.user._id.toString() === targetUserId;
  const isAdmin = req.user.role === 'admin';
  if (!isOwner && !isAdmin) {
    throw new AppError('No tienes permiso para acceder o modificar este usuario.', 403);
  }
}

export const getAllUsers = asyncHandler(async (req, res) => {
  const { role, search } = req.query;
  const { page, limit, skip } = getPaginationParams(req.query);

  const filter = {};
  if (role) {
    filter.role = role;
  }
  if (search) {
    const regex = new RegExp(search, 'i');
    filter.$or = [{ name: regex }, { email: regex }];
  }

  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);

  res.status(200).json({
    status: 'success',
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    },
    data: { users },
  });
});

export const getUserById = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  assertOwnerOrAdmin(req, id);

  const user = await User.findById(id);
  if (!user) {
    return next(new AppError('Usuario no encontrado.', 404));
  }

  res.status(200).json({
    status: 'success',
    data: { user },
  });
});

export const updateUser = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  assertOwnerOrAdmin(req, id);

  const user = await User.findById(id).select('+password');
  if (!user) {
    return next(new AppError('Usuario no encontrado.', 404));
  }

  const editableFields = ['name', 'phone', 'address', 'password'];
  for (const field of editableFields) {
    if (req.body[field] !== undefined) {
      user[field] = req.body[field];
    }
  }

  await user.save();

  res.status(200).json({
    status: 'success',
    message: 'Usuario actualizado correctamente.',
    data: { user },
  });
});

export const updateUserRole = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { role, isActive } = req.body;

  const user = await User.findById(id);
  if (!user) {
    return next(new AppError('Usuario no encontrado.', 404));
  }

  if (role !== undefined) {
    user.role = role;
  }
  if (isActive !== undefined) {
    user.isActive = isActive;
  }

  await user.save();

  res.status(200).json({
    status: 'success',
    message: 'Permisos de usuario actualizados.',
    data: { user },
  });
});

export const deleteUser = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  assertOwnerOrAdmin(req, id);

  const user = await User.findByIdAndDelete(id);
  if (!user) {
    return next(new AppError('Usuario no encontrado.', 404));
  }

  res.status(200).json({
    status: 'success',
    message: 'Usuario eliminado correctamente.',
  });
});
