import { Request, Response } from 'express';
import { AuthService } from './auth.service';

const service = new AuthService();

export function getAuthStatus(_req: Request, res: Response): void {
  res.json({ ok: true, ...service.getStatus() });
}
