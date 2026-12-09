import { Request, Response } from 'express';
import { TablesService } from './tables.service';

const service = new TablesService();

export function getTablesStatus(_req: Request, res: Response): void {
  res.json({ ok: true, ...service.getStatus() });
}
