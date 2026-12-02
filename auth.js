import jwt from 'jsonwebtoken';
import { AppError } from '../utils/errors.js';
export function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return next(new AppError('Authentication required.', 401));
  try {
    req.admin = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch { next(new AppError('Invalid or expired session. Please sign in again.', 401)); }
}
export function requireRole(...roles) {
  return (req, res, next) => roles.includes(req.admin?.role)
    ? next() : next(new AppError('You do not have permission to perform this action.', 403));
}
