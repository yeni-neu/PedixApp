import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { AppError, asyncHandler } from '../utils/appError.js';
import { verifyToken } from '../utils/jwt.js';

/**
 * Verifica el token JWT almacenado en la cookie HTTPOnly y adjunta el usuario en req.user.
 */
export const authenticate = asyncHandler(async (req, _res, next) => {
  const token = req.cookies?.[env.COOKIE_NAME];

  if (!token) {
    return next(new AppError('No autenticado. Inicia sesión para continuar.', 401));
  }

  const decoded = verifyToken(token);
  const user = await User.findById(decoded.id);

  if (!user || !user.isActive) {
    return next(new AppError('El usuario asociado a esta sesión no existe o está inactivo.', 401));
  }

  req.user = user;
  next();
});

/**
 * Restringe el acceso a usuarios cuyo rol esté incluido en allowedRoles.
 */
export function authorize(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError('No autenticado.', 401));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError(
          `Acceso denegado. Se requiere uno de los siguientes roles: ${allowedRoles.join(', ')}.`,
          403,
        ),
      );
    }

    next();
  };
}
