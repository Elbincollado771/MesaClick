import { Router } from 'express';
import { authMiddleware } from '../../middlewares/auth.middleware';
import {
  cancelReservation,
  cancelReservationByToken,
  confirmReservationByToken,
  createConsoleReservation,
  createReservation,
  getAvailability,
  getReservationById,
  getReservationByToken,
  listReservations,
  updateReservation,
  updateReservationStatus,
} from './reservations.controller';

export const reservationsRouter = Router();

reservationsRouter.get('/availability', getAvailability);
reservationsRouter.get('/token/:token', getReservationByToken);
reservationsRouter.post('/token/:token/confirmar', confirmReservationByToken);
reservationsRouter.post('/token/:token/cancelar', cancelReservationByToken);
reservationsRouter.get('/', authMiddleware, listReservations);
reservationsRouter.post('/', createReservation);
reservationsRouter.post('/consola', authMiddleware, createConsoleReservation);
reservationsRouter.get('/:id', authMiddleware, getReservationById);
reservationsRouter.patch(
  '/:id/estado',
  authMiddleware,
  updateReservationStatus,
);
reservationsRouter.patch('/:id/cancelar', authMiddleware, cancelReservation);
reservationsRouter.patch('/:id', authMiddleware, updateReservation);
