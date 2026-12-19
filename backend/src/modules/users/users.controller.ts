import { NextFunction, Request, Response } from 'express';
import { getAuthUser } from '../../middlewares/auth.middleware';
import { UsersService } from './users.service';

const service = new UsersService();

export async function listUsers(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const usuarios = await service.listUsers();
    res.json({ ok: true, data: usuarios });
  } catch (error) {
    next(error);
  }
}

export async function createUser(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const usuario = await service.createUser(req.body ?? {});
    res.status(201).json({ ok: true, data: usuario });
  } catch (error) {
    next(error);
  }
}

export async function updateUser(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const admin = getAuthUser(req);
    const idUsuario = Number(req.params.id);
    const usuario = await service.updateUser(
      idUsuario,
      req.body ?? {},
      admin.idUsuario,
    );
    res.json({ ok: true, data: usuario });
  } catch (error) {
    next(error);
  }
}
