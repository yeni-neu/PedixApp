import { User } from '../models/User.js';
import { AppError, asyncHandler } from '../utils/appError.js';
import { clearAuthCookie, setAuthCookie, signToken } from '../utils/jwt.js';

export const register = asyncHandler(async (req, res, next) => {
  const { name, email, password, phone, address } = req.body;

  if (!name || !email || !password) {
    return next(new AppError('Nombre, correo y contraseña son obligatorios.', 400));
  }

  const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
  if (existingUser) {
    return next(new AppError('Ya existe una cuenta registrada con ese correo.', 409));
  }

  const user = await User.create({
    name,
    email,
    password,
    phone,
    address,
    role: 'cliente',
  });

  const token = signToken({ id: user._id, role: user.role });
  setAuthCookie(res, token);

  res.status(201).json({
    status: 'success',
    message: 'Usuario registrado exitosamente.',
    data: { user },
  });
});

export const login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return next(new AppError('Debes proporcionar correo y contraseña.', 400));
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');

  if (!user || !(await user.comparePassword(password))) {
    return next(new AppError('Credenciales inválidas.', 401));
  }

  if (!user.isActive) {
    return next(new AppError('Esta cuenta se encuentra desactivada.', 403));
  }

  const token = signToken({ id: user._id, role: user.role });
  setAuthCookie(res, token);

  res.status(200).json({
    status: 'success',
    message: 'Inicio de sesión exitoso.',
    data: { user },
  });
});

export const logout = asyncHandler(async (_req, res) => {
  clearAuthCookie(res);

  res.status(200).json({
    status: 'success',
    message: 'Sesión cerrada correctamente.',
  });
});

export const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    status: 'success',
    data: { user: req.user },
  });
});
