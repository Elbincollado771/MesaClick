import { Request, Response } from 'express';
import { ReservationsService } from './reservations.service';

const service = new ReservationsService();

export function getReservationsStatus(_req: Request, res: Response): void {
  res.json({ ok: true, ...service.getStatus() });
}
