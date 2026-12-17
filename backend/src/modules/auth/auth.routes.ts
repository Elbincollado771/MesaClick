import { Router } from 'express';
import { authMiddleware } from '../../middlewares/auth.middleware';
import { login, me } from './auth.controller';

export const authRouter = Router();

authRouter.post('/login', login);
authRouter.get('/me', authMiddleware, me);
