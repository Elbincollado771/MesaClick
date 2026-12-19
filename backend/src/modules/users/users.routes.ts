import { Router } from 'express';
import {
  authMiddleware,
  requireAdmin,
} from '../../middlewares/auth.middleware';
import { createUser, listUsers, updateUser } from './users.controller';

export const usersRouter = Router();

usersRouter.use(authMiddleware, requireAdmin);

usersRouter.get('/', listUsers);
usersRouter.post('/', createUser);
usersRouter.patch('/:id', updateUser);
