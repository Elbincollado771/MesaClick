import { Router } from 'express';
import { authMiddleware } from '../../middlewares/auth.middleware';
import {
  cancelReservation,
  createConsoleReservation,
  createReservation,
  getAvailability,
  getReservationById,
  listReservations,
  updateReservation,
  updateReservationStatus,
} from './reservations.controller';

export const reservationsRouter = Router();

reservationsRouter.get('/availability', getAvailability);
reservationsRouter.get('/', authMiddleware, listReservations);
reservationsRouter.post('/', createReservation);
reservationsRouter.post('/consola', authMiddleware, createConsoleReservation);
reservationsRouter.get('/:id', getReservationById);
reservationsRouter.patch(
  '/:id/estado',
  authMiddleware,
  updateReservationStatus,
);
reservationsRouter.patch('/:id/cancelar', cancelReservation);
reservationsRouter.patch('/:id', authMiddleware, updateReservation);
