import { NextFunction, Request, Response } from 'express';
import { getAuthUser } from '../../middlewares/auth.middleware';
import { TablesService } from './tables.service';

const service = new TablesService();

export async function getTables(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const fecha =
      typeof req.query.fecha === 'string' ? req.query.fecha : undefined;
    const mesas = await service.listTablesWithStatus(fecha);
    res.json({ ok: true, data: mesas });
  } catch (error) {
    next(error);
  }
}

export async function occupyTable(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const user = getAuthUser(req);
    const idMesa = Number(req.params.id);
    const resultado = await service.occupyWalkInTable(
      idMesa,
      user.idUsuario,
      req.body,
    );
    res.status(201).json({ ok: true, data: resultado });
  } catch (error) {
    next(error);
  }
}
