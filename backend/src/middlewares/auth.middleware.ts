import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';

export function authMiddleware(req: Request, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    res.status(401).json({ ok: false, message: 'Token de autorización requerido' });
    return;
  }

  try {
    const token = header.slice(7);
    const decoded = jwt.verify(token, env.jwtSecret);
    (req as Request & { user?: unknown }).user = decoded;
    next();
  } catch {
    res.status(401).json({ ok: false, message: 'Token inválido o expirado' });
  }
}
