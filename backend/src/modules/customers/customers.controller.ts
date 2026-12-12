import { Request, Response } from 'express';
import { CustomersService } from './customers.service';

const service = new CustomersService();

export function getCustomersStatus(_req: Request, res: Response): void {
  res.json({ ok: true, ...service.getStatus() });
}
