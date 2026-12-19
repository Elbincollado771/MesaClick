import { Router } from 'express';
import {
  authMiddleware,
  requireAdmin,
} from '../../middlewares/auth.middleware';
import {
  createTable,
  getTables,
  getTablesConfig,
  occupyTable,
  updateTable,
} from './tables.controller';

export const tablesRouter = Router();

tablesRouter.get('/', authMiddleware, getTables);
tablesRouter.get('/config', authMiddleware, requireAdmin, getTablesConfig);
tablesRouter.post('/', authMiddleware, requireAdmin, createTable);
tablesRouter.patch('/:id', authMiddleware, requireAdmin, updateTable);
tablesRouter.post('/:id/ocupar', authMiddleware, occupyTable);
