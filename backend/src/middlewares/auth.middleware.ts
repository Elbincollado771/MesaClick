import { RolUsuario } from '@prisma/client';
import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { AppError } from '../utils/app-error';

export interface JwtUserPayload {
  idUsuario: number;
  nombre: string;
  correo: string;
  rol: RolUsuario;
}

export function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    res
      .status(401)
      .json({ ok: false, message: 'Token de autorización requerido.' });
    return;
  }

  try {
    const token = header.slice(7);
    const decoded = jwt.verify(token, env.jwtSecret) as JwtUserPayload;
    (req as Request & { user?: JwtUserPayload }).user = decoded;
    next();
  } catch {
    res.status(401).json({ ok: false, message: 'Token inválido o expirado.' });
  }
}

export function getAuthUser(req: Request): JwtUserPayload {
  const user = (req as Request & { user?: JwtUserPayload }).user;
  if (!user?.idUsuario) {
    throw new AppError(401, 'Sesión no válida o usuario no autenticado.');
  }
  return user;
}
