import { Router } from 'express';
import { getReservationsStatus } from './reservations.controller';

export const reservationsRouter = Router();

reservationsRouter.get('/', getReservationsStatus);
