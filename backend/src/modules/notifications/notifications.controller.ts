import { Request, Response } from 'express';
import { NotificationsService } from './notifications.service';

const service = new NotificationsService();

export function getNotificationsStatus(_req: Request, res: Response): void {
  res.json({ ok: true, ...service.getStatus() });
}
