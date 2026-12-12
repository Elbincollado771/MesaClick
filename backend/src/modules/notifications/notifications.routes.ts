import { Router } from 'express';
import { getNotificationsStatus } from './notifications.controller';

export const notificationsRouter = Router();

notificationsRouter.get('/', getNotificationsStatus);
