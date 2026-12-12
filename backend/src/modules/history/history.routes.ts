import { Router } from 'express';
import { getHistoryStatus } from './history.controller';

export const historyRouter = Router();

historyRouter.get('/', getHistoryStatus);
