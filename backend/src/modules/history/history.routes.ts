import { Router } from 'express';
import { authMiddleware } from '../../middlewares/auth.middleware';
import { getHistory } from './history.controller';

export const historyRouter = Router();

historyRouter.get('/', authMiddleware, getHistory);
