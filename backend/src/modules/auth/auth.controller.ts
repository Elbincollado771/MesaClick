import { NextFunction, Request, Response } from 'express';
import { getAuthUser } from '../../middlewares/auth.middleware';
import { AuthService } from './auth.service';

const service = new AuthService();

export async function login(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const resultado = await service.login(req.body?.correo, req.body?.password);
    res.json({ ok: true, data: resultado });
  } catch (error) {
    next(error);
  }
}

export function me(req: Request, res: Response, next: NextFunction): void {
  try {
    const usuario = getAuthUser(req);
    res.json({ ok: true, data: usuario });
  } catch (error) {
    next(error);
  }
}
