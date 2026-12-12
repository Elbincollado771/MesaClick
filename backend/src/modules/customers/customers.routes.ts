import { Router } from 'express';
import { getCustomersStatus } from './customers.controller';

export const customersRouter = Router();

customersRouter.get('/', getCustomersStatus);
