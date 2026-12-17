import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env';
import { prisma } from '../../config/prisma';
import { JwtUserPayload } from '../../middlewares/auth.middleware';
import { AppError } from '../../utils/app-error';

export class AuthService {
  async login(correoRaw: unknown, passwordRaw: unknown) {
    const correo =
      typeof correoRaw === 'string' ? correoRaw.trim().toLowerCase() : '';
    const password = typeof passwordRaw === 'string' ? passwordRaw : '';

    if (!correo || !password) {
      throw new AppError(400, 'Debes ingresar el correo y la contraseña.');
    }

    const usuario = await prisma.usuario.findUnique({
      where: { correo },
    });

    if (!usuario) {
      throw new AppError(401, 'Correo o contraseña incorrectos.');
    }

    if (!usuario.activo) {
      throw new AppError(403, 'Esta cuenta de usuario está desactivada.');
    }

    const coincide = await bcrypt.compare(password, usuario.passwordHash);
    if (!coincide) {
      throw new AppError(401, 'Correo o contraseña incorrectos.');
    }

    const payload: JwtUserPayload = {
      idUsuario: usuario.idUsuario,
      nombre: usuario.nombre,
      correo: usuario.correo,
      rol: usuario.rol,
    };

    const token = jwt.sign(payload, env.jwtSecret, {
      expiresIn: env.jwtExpiresIn as jwt.SignOptions['expiresIn'],
    });

    return {
      token,
      usuario: payload,
    };
  }
}
