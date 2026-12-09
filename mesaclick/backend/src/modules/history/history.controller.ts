import { Request, Response } from 'express';
import { HistoryService } from './history.service';

const service = new HistoryService();

export function getHistoryStatus(_req: Request, res: Response): void {
  res.json({ ok: true, ...service.getStatus() });
}
