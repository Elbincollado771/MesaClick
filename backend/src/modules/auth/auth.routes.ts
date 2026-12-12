import { Router } from 'express';
import { getAuthStatus } from './auth.controller';

export const authRouter = Router();

authRouter.get('/', getAuthStatus);
