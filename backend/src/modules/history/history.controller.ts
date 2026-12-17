import { NextFunction, Request, Response } from 'express';
import { HistoryService } from './history.service';

const service = new HistoryService();

export async function getHistory(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const resultado =
      typeof req.query.resultado === 'string' ? req.query.resultado : undefined;
    const busqueda =
      typeof req.query.busqueda === 'string' ? req.query.busqueda : undefined;
    const registros = await service.listHistory(resultado, busqueda);
    res.json({ ok: true, data: registros });
  } catch (error) {
    next(error);
  }
}
