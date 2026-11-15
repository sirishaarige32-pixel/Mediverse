import { Router } from 'express';
import { AuthController } from './auth.controller.js';
import { requireAuth } from '../../middleware/auth.js';

export const authRouter = Router();

authRouter.post('/send-otp', AuthController.sendOtp);
authRouter.post('/verify-otp', AuthController.verifyOtp);
authRouter.post('/register', AuthController.register);
authRouter.post('/logout', AuthController.logout);
authRouter.get('/me', requireAuth, AuthController.getMe);
