import { Prisma } from '@prisma/client';
import { NextFunction, Request, Response } from 'express';
import { AppError } from '../utils/app-error';

export function errorMiddleware(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      ok: false,
      message: err.message,
    });
    return;
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      res.status(409).json({
        ok: false,
        message: 'Ya existe un registro con esos datos únicos.',
      });
      return;
    }
    if (err.code === 'P2025') {
      res.status(404).json({
        ok: false,
        message: 'El registro solicitado no existe.',
      });
      return;
    }
  }

  console.error('[MesaClick Error]', err);
  res.status(500).json({
    ok: false,
    message: 'Error interno del servidor.',
  });
}
