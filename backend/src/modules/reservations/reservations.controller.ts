import { NextFunction, Request, Response } from 'express';
import { getAuthUser } from '../../middlewares/auth.middleware';
import { ReservationsService } from './reservations.service';

const service = new ReservationsService();

export async function getAvailability(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const data = await service.getAvailability(
      req.query.fecha,
      req.query.personas,
    );
    res.json({ ok: true, data });
  } catch (error) {
    next(error);
  }
}

export async function createReservation(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const data = await service.createReservation(req.body ?? {});
    res.status(201).json({ ok: true, data });
  } catch (error) {
    next(error);
  }
}

export async function getReservationById(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const data = await service.getById(String(req.params.id));
    res.json({ ok: true, data });
  } catch (error) {
    next(error);
  }
}

export async function updateReservationStatus(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const user = getAuthUser(req);
    const accionOEstado = req.body?.accion ?? req.body?.estado;
    const data = await service.changeStatusByStaff(
      String(req.params.id),
      accionOEstado,
      user.idUsuario,
    );
    res.json({ ok: true, data });
  } catch (error) {
    next(error);
  }
}

export async function cancelReservation(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const data = await service.cancelByCustomer(String(req.params.id));
    res.json({ ok: true, data });
  } catch (error) {
    next(error);
  }
}
