import { Request, Response, NextFunction } from 'express';
import { SendOtpSchema, VerifyOtpSchema, RegisterUserSchema } from './auth.schemas.js';
import { AuthService } from './auth.service.js';

export class AuthController {
  static async sendOtp(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const input = SendOtpSchema.parse(req.body);
      const result = await AuthService.sendOtp(input);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  static async verifyOtp(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const input = VerifyOtpSchema.parse(req.body);
      const clientInfo = {
        userAgent: req.headers['user-agent'],
        ipAddress: req.ip || req.socket.remoteAddress,
      };

      const result = await AuthService.verifyOtp(input, clientInfo);

      if (!result.success) {
        res.status(400).json(result);
        return;
      }

      if ('token' in result && result.token) {
        // Set secure HTTP-only session cookie
        res.cookie('mv_session_token', result.token, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'lax',
          maxAge: 14 * 24 * 60 * 60 * 1000,
        });
      }

      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  static async register(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const input = RegisterUserSchema.parse(req.body);
      const clientInfo = {
        userAgent: req.headers['user-agent'],
        ipAddress: req.ip || req.socket.remoteAddress,
      };

      const result = await AuthService.register(input, clientInfo);

      // Set cookie
      res.cookie('mv_session_token', result.token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 14 * 24 * 60 * 60 * 1000,
      });

      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }

  static async logout(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const authHeader = req.headers.authorization;
      const rawToken = authHeader?.startsWith('Bearer ')
        ? authHeader.slice(7).trim()
        : (req.cookies?.mv_session_token as string | undefined);

      if (rawToken) {
        await AuthService.logout(rawToken);
      }

      res.clearCookie('mv_session_token');
      res.status(200).json({
        success: true,
        message: 'Logged out successfully.',
      });
    } catch (error) {
      next(error);
    }
  }

  static async getMe(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: 'UNAUTHENTICATED',
          message: 'Not authenticated.',
        });
        return;
      }

      res.status(200).json({
        success: true,
        user: req.user,
        sessionId: req.sessionId,
      });
    } catch (error) {
      next(error);
    }
  }
}
