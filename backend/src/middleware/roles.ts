import { Request, Response, NextFunction } from 'express';
import { AuthUser } from '../types/express.js';

export function requireRole(...allowedRoles: Array<AuthUser['role']>) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: 'UNAUTHENTICATED',
        message: 'You must be logged in to access this resource.',
      });
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        error: 'FORBIDDEN',
        message: `Access denied. Requires one of [${allowedRoles.join(', ')}], but current user is [${req.user.role}].`,
      });
      return;
    }

    next();
  };
}
