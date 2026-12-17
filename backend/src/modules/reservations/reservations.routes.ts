import { Router } from 'express';
import { authMiddleware } from '../../middlewares/auth.middleware';
import {
  cancelReservation,
  createReservation,
  getAvailability,
  getReservationById,
  updateReservationStatus,
} from './reservations.controller';

export const reservationsRouter = Router();

reservationsRouter.get('/availability', getAvailability);
reservationsRouter.post('/', createReservation);
reservationsRouter.get('/:id', getReservationById);
reservationsRouter.patch(
  '/:id/estado',
  authMiddleware,
  updateReservationStatus,
);
reservationsRouter.patch('/:id/cancelar', cancelReservation);
