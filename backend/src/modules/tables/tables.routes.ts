import { Router } from 'express';
import { getTablesStatus } from './tables.controller';

export const tablesRouter = Router();

tablesRouter.get('/', getTablesStatus);
