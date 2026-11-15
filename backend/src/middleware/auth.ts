import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import { query } from '../database/pool.js';
import { AuthUser } from '../types/express.js';

export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export async function requireAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  const authHeader = req.headers.authorization;
  const rawToken = authHeader?.startsWith('Bearer ')
    ? authHeader.slice(7).trim()
    : (req.cookies?.mv_session_token as string | undefined);

  if (!rawToken) {
    res.status(401).json({
      success: false,
      error: 'UNAUTHENTICATED',
      message: 'Authentication token is missing. Please log in.',
    });
    return;
  }

  try {
    const tokenHash = hashToken(rawToken);
    const dbRes = await query('SELECT validate_session($1) AS res;', [tokenHash]);
    const validation = dbRes.rows[0]?.res;

    if (!validation || !validation.valid) {
      res.status(401).json({
        success: false,
        error: validation?.error || 'SESSION_EXPIRED',
        message: 'Your session has expired or been revoked. Please log in again.',
      });
      return;
    }

    req.user = {
      id: validation.user_id,
      role: validation.role,
      fullName: validation.full_name,
      phone: validation.phone,
    };
    req.sessionId = validation.session_id;

    next();
  } catch (error) {
    console.error('[Auth Middleware] Verification error:', error);
    res.status(500).json({
      success: false,
      error: 'AUTH_VERIFICATION_FAILED',
      message: 'Failed to verify session authentication.',
    });
  }
}

export async function optionalAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  const authHeader = req.headers.authorization;
  const rawToken = authHeader?.startsWith('Bearer ')
    ? authHeader.slice(7).trim()
    : (req.cookies?.mv_session_token as string | undefined);

  if (!rawToken) {
    return next();
  }

  try {
    const tokenHash = hashToken(rawToken);
    const dbRes = await query('SELECT validate_session($1) AS res;', [tokenHash]);
    const validation = dbRes.rows[0]?.res;

    if (validation && validation.valid) {
      req.user = {
        id: validation.user_id,
        role: validation.role,
        fullName: validation.full_name,
        phone: validation.phone,
      };
      req.sessionId = validation.session_id;
    }
  } catch (error) {
    console.warn('[Optional Auth] Error parsing session:', error);
  }

  next();
}
