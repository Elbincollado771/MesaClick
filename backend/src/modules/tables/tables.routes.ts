import { Router } from 'express';
import { authMiddleware } from '../../middlewares/auth.middleware';
import { getTables, occupyTable } from './tables.controller';

export const tablesRouter = Router();

tablesRouter.get('/', authMiddleware, getTables);
tablesRouter.post('/:id/ocupar', authMiddleware, occupyTable);
