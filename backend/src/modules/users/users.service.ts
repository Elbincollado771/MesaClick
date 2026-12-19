import { Prisma, RolUsuario } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { prisma } from '../../config/prisma';
import { AppError } from '../../utils/app-error';

const USER_SELECT = {
  idUsuario: true,
  nombre: true,
  correo: true,
  rol: true,
  activo: true,
} as const;

function validarRol(rolRaw: unknown): RolUsuario {
  if (rolRaw === RolUsuario.ADMIN || rolRaw === RolUsuario.PERSONAL) {
    return rolRaw;
  }
  throw new AppError(400, 'Rol no válido. Usa ADMIN o PERSONAL.');
}

export class UsersService {
  async listUsers() {
    return prisma.usuario.findMany({
      select: USER_SELECT,
      orderBy: { idUsuario: 'asc' },
    });
  }

  async createUser(body: Record<string, unknown>) {
    const nombre = typeof body?.nombre === 'string' ? body.nombre.trim() : '';
    const correo =
      typeof body?.correo === 'string' ? body.correo.trim().toLowerCase() : '';
    const password = typeof body?.password === 'string' ? body.password : '';
    const rol = validarRol(body?.rol);

    if (!nombre || nombre.length > 100) {
      throw new AppError(
        400,
        'El nombre es obligatorio (máximo 100 caracteres).',
      );
    }
    if (!correo || correo.length > 150 || !/^\S+@\S+\.\S+$/.test(correo)) {
      throw new AppError(400, 'Correo electrónico no válido.');
    }
    if (password.length < 8) {
      throw new AppError(
        400,
        'La contraseña debe tener al menos 8 caracteres.',
      );
    }

    const existente = await prisma.usuario.findUnique({ where: { correo } });
    if (existente) {
      throw new AppError(409, 'Ya existe un usuario con ese correo.');
    }

    const passwordHash = await bcrypt.hash(password, 10);

    return prisma.usuario.create({
      data: {
        nombre,
        correo,
        passwordHash,
        rol,
        activo: true,
      },
      select: USER_SELECT,
    });
  }

  async updateUser(
    idUsuario: number,
    body: Record<string, unknown>,
    idAdminActual: number,
  ) {
    if (!Number.isInteger(idUsuario) || idUsuario <= 0) {
      throw new AppError(400, 'Identificador de usuario no válido.');
    }

    const actual = await prisma.usuario.findUnique({ where: { idUsuario } });
    if (!actual) {
      throw new AppError(404, 'Usuario no encontrado.');
    }

    const data: Prisma.UsuarioUpdateInput = {};

    if (body?.nombre !== undefined) {
      const nombre = typeof body.nombre === 'string' ? body.nombre.trim() : '';
      if (!nombre || nombre.length > 100) {
        throw new AppError(
          400,
          'El nombre es obligatorio (máximo 100 caracteres).',
        );
      }
      data.nombre = nombre;
    }

    if (body?.correo !== undefined) {
      const correo =
        typeof body.correo === 'string' ? body.correo.trim().toLowerCase() : '';
      if (!correo || correo.length > 150 || !/^\S+@\S+\.\S+$/.test(correo)) {
        throw new AppError(400, 'Correo electrónico no válido.');
      }
      if (correo !== actual.correo) {
        const duplicado = await prisma.usuario.findUnique({
          where: { correo },
        });
        if (duplicado) {
          throw new AppError(409, 'Ya existe un usuario con ese correo.');
        }
      }
      data.correo = correo;
    }

    if (body?.rol !== undefined) {
      const rol = validarRol(body.rol);
      if (idUsuario === idAdminActual && rol !== actual.rol) {
        throw new AppError(
          400,
          'No puedes cambiar tu propio rol para no perder el acceso de administrador.',
        );
      }
      data.rol = rol;
    }

    if (body?.activo !== undefined) {
      if (typeof body.activo !== 'boolean') {
        throw new AppError(400, 'El campo activo debe ser booleano.');
      }
      if (idUsuario === idAdminActual && body.activo === false) {
        throw new AppError(400, 'No puedes desactivar tu propia cuenta.');
      }
      data.activo = body.activo;
    }

    if (typeof body?.password === 'string' && body.password.length > 0) {
      if (body.password.length < 8) {
        throw new AppError(
          400,
          'La contraseña debe tener al menos 8 caracteres.',
        );
      }
      data.passwordHash = await bcrypt.hash(body.password, 10);
    }

    if (Object.keys(data).length === 0) {
      throw new AppError(
        400,
        'Debes enviar al menos un campo para actualizar.',
      );
    }

    return prisma.usuario.update({
      where: { idUsuario },
      data,
      select: USER_SELECT,
    });
  }
}
