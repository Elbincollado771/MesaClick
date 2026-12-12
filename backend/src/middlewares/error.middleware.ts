import { NextFunction, Request, Response } from 'express';

export function errorMiddleware(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  console.error('[MesaClick Error]', err);
  res.status(500).json({
    ok: false,
    message: err.message || 'Error interno del servidor',
  });
}
