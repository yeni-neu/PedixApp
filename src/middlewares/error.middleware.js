import { env } from '../config/env.js';
import { AppError } from '../utils/appError.js';

/**
 * Manejador de ruta no encontrada (404).
 */
export function notFoundHandler(req, _res, next) {
  next(new AppError(`No se encontró la ruta ${req.method} ${req.originalUrl}`, 404));
}

function normalizeError(err) {
  if (err.name === 'CastError') {
    return new AppError(`Identificador inválido para ${err.path}: ${err.value}`, 400);
  }

  if (err.code === 11000) {
    const duplicatedFields = Object.keys(err.keyValue || {}).join(', ');
    return new AppError(`Ya existe un registro con el valor de: ${duplicatedFields}.`, 409);
  }

  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((item) => item.message);
    return new AppError('Error de validación en los datos enviados.', 400, messages);
  }

  if (err.name === 'JsonWebTokenError') {
    return new AppError('Token de sesión inválido. Inicia sesión nuevamente.', 401);
  }

  if (err.name === 'TokenExpiredError') {
    return new AppError('Tu sesión expiró. Inicia sesión nuevamente.', 401);
  }

  return err;
}

/**
 * Manejador global de errores 
 */
export function globalErrorHandler(err, _req, res, _next) {
  const normalized = normalizeError(err);
  const statusCode = normalized.statusCode || 500;
  const status = normalized.status || 'error';

  const response = {
    status,
    message: normalized.isOperational
      ? normalized.message
      : 'Ocurrió un error interno en el servidor.',
  };

  if (normalized.details) {
    response.details = normalized.details;
  }

  if (env.NODE_ENV === 'development') {
    response.stack = normalized.stack;
    if (!normalized.isOperational) {
      response.originalError = err.message;
    }
  }

  if (statusCode >= 500) {
    console.error('[ERROR GLOBAL]', err);
  }

  res.status(statusCode).json(response);
}
