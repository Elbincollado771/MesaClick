import { EstadoReserva, Prisma, ResultadoHistorial } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { emitTableStatusUpdate } from '../../realtime/socket';
import { AppError } from '../../utils/app-error';
import {
  RESERVATION_DURATION_MINUTES,
  addMinutes,
  endOfDayUTC,
  formatFechaUTC,
  formatHoraUTC,
  nowRDAsUTC,
  startOfDayUTC,
} from '../../utils/date';

export type EstadoMesaCalculado = 'LIBRE' | 'RESERVADA' | 'OCUPADA';

const MESA_CONFIG_SELECT = {
  idMesa: true,
  numero: true,
  capacidad: true,
  activa: true,
} as const;

export class TablesService {
  async listTablesWithStatus(fechaFiltro?: string) {
    const ahora = nowRDAsUTC();
    const hoyISO = formatFechaUTC(ahora);

    const rangoInicio = fechaFiltro
      ? startOfDayUTC(fechaFiltro)
      : startOfDayUTC(hoyISO);
    const rangoFin = fechaFiltro
      ? endOfDayUTC(fechaFiltro)
      : new Date(
          Math.max(
            endOfDayUTC(hoyISO).getTime(),
            ahora.getTime() + 24 * 60 * 60 * 1000,
          ),
        );

    const mesas = await prisma.mesa.findMany({
      where: { activa: true },
      orderBy: { numero: 'asc' },
      include: {
        reservas: {
          where: {
            OR: [
              { estado: EstadoReserva.OCUPADA },
              {
                estado: {
                  in: [EstadoReserva.PENDIENTE, EstadoReserva.CONFIRMADA],
                },
                inicio: { lte: rangoFin },
                fin: { gte: rangoInicio },
              },
            ],
          },
          include: { cliente: true },
          orderBy: { inicio: 'asc' },
        },
      },
    });

    return mesas.map((mesa) => {
      const ocupada = mesa.reservas.find(
        (r) => r.estado === EstadoReserva.OCUPADA,
      );
      const activas = mesa.reservas.filter(
        (r) =>
          r.estado === EstadoReserva.PENDIENTE ||
          r.estado === EstadoReserva.CONFIRMADA,
      );

      // Prioriza reserva vigente/futura; si quedó una pendiente de hoy sin cerrar, también la muestra
      const proxima =
        activas.find((r) => r.fin >= ahora) ??
        activas.find((r) => formatFechaUTC(r.inicio) === hoyISO) ??
        null;

      const reservaActiva = ocupada ?? proxima;
      const estado: EstadoMesaCalculado = ocupada
        ? 'OCUPADA'
        : reservaActiva
          ? 'RESERVADA'
          : 'LIBRE';

      return {
        idMesa: mesa.idMesa,
        numero: mesa.numero,
        capacidad: mesa.capacidad,
        activa: mesa.activa,
        estado,
        reservaVigente: reservaActiva
          ? {
              idReserva: reservaActiva.idReserva,
              idMesa: mesa.idMesa,
              cliente: reservaActiva.cliente.nombre,
              fecha: formatFechaUTC(reservaActiva.inicio),
              hora: formatHoraUTC(reservaActiva.inicio),
              cantidadPersonas: reservaActiva.cantidadPersonas,
              estado: reservaActiva.estado,
            }
          : null,
      };
    });
  }

  // Lista todas las mesas (activas e inactivas) para la pantalla de Gestión (ADMIN)
  async listTablesConfig() {
    return prisma.mesa.findMany({
      select: MESA_CONFIG_SELECT,
      orderBy: { numero: 'asc' },
    });
  }

  async createTable(body: Record<string, unknown>) {
    const numero = Number(body?.numero);
    const capacidad = Number(body?.capacidad);

    if (!Number.isInteger(numero) || numero <= 0) {
      throw new AppError(
        400,
        'El número de mesa debe ser un entero mayor que cero.',
      );
    }
    if (!Number.isInteger(capacidad) || capacidad <= 0 || capacidad > 20) {
      throw new AppError(
        400,
        'La capacidad debe ser un entero entre 1 y 20 personas.',
      );
    }

    const existente = await prisma.mesa.findUnique({ where: { numero } });
    if (existente) {
      throw new AppError(409, `Ya existe la mesa ${numero}.`);
    }

    const creada = await prisma.mesa.create({
      data: { numero, capacidad, activa: true },
      select: MESA_CONFIG_SELECT,
    });

    emitTableStatusUpdate({ idMesa: creada.idMesa, estado: 'LIBRE' });
    return creada;
  }

  async updateTable(idMesa: number, body: Record<string, unknown>) {
    if (!Number.isInteger(idMesa) || idMesa <= 0) {
      throw new AppError(400, 'Identificador de mesa no válido.');
    }

    const actual = await prisma.mesa.findUnique({ where: { idMesa } });
    if (!actual) {
      throw new AppError(404, 'Mesa no encontrada.');
    }

    const data: Prisma.MesaUpdateInput = {};

    if (body?.numero !== undefined) {
      const numero = Number(body.numero);
      if (!Number.isInteger(numero) || numero <= 0) {
        throw new AppError(
          400,
          'El número de mesa debe ser un entero mayor que cero.',
        );
      }
      if (numero !== actual.numero) {
        const duplicada = await prisma.mesa.findUnique({ where: { numero } });
        if (duplicada) {
          throw new AppError(409, `Ya existe la mesa ${numero}.`);
        }
      }
      data.numero = numero;
    }

    if (body?.capacidad !== undefined) {
      const capacidad = Number(body.capacidad);
      if (!Number.isInteger(capacidad) || capacidad <= 0 || capacidad > 20) {
        throw new AppError(
          400,
          'La capacidad debe ser un entero entre 1 y 20 personas.',
        );
      }
      data.capacidad = capacidad;
    }

    if (body?.activa !== undefined) {
      if (typeof body.activa !== 'boolean') {
        throw new AppError(400, 'El campo activa debe ser booleano.');
      }
      if (body.activa === false) {
        const tienePendientes = await prisma.reserva.findFirst({
          where: {
            idMesa,
            estado: {
              in: [
                EstadoReserva.PENDIENTE,
                EstadoReserva.CONFIRMADA,
                EstadoReserva.OCUPADA,
              ],
            },
          },
          select: { idReserva: true },
        });

        if (tienePendientes) {
          throw new AppError(
            409,
            'La mesa tiene reservas pendientes u ocupadas. Reasígnalas o cancélalas antes de desactivarla.',
          );
        }
      }
      data.activa = body.activa;
    }

    if (Object.keys(data).length === 0) {
      throw new AppError(
        400,
        'Debes enviar al menos un campo para actualizar.',
      );
    }

    const actualizada = await prisma.mesa.update({
      where: { idMesa },
      data,
      select: MESA_CONFIG_SELECT,
    });

    emitTableStatusUpdate({
      idMesa: actualizada.idMesa,
      estado: actualizada.activa ? 'LIBRE' : 'INACTIVA',
    });

    return actualizada;
  }

  // Soporta el botón "Sentar clientes" en una mesa LIBRE
  async occupyWalkInTable(
    idMesa: number,
    idUsuario: number,
    payload?: { nombre?: unknown; cantidadPersonas?: unknown },
  ) {
    if (!Number.isInteger(idMesa) || idMesa <= 0) {
      throw new AppError(400, 'Identificador de mesa no válido.');
    }

    const ahora = nowRDAsUTC();
    const fin = addMinutes(ahora, RESERVATION_DURATION_MINUTES);

    const resultado = await prisma.$transaction(async (tx) => {
      const mesa = await tx.mesa.findUnique({ where: { idMesa } });
      if (!mesa || !mesa.activa) {
        throw new AppError(404, 'Mesa no encontrada o inactiva.');
      }

      const conflicto = await tx.reserva.findFirst({
        where: {
          idMesa,
          OR: [
            { estado: EstadoReserva.OCUPADA },
            {
              estado: {
                in: [EstadoReserva.PENDIENTE, EstadoReserva.CONFIRMADA],
              },
              inicio: { lt: fin },
              fin: { gt: ahora },
            },
          ],
        },
      });

      if (conflicto) {
        throw new AppError(
          409,
          'Esta mesa ya está ocupada o tiene una reserva inmediata.',
        );
      }

      const nombreCliente =
        typeof payload?.nombre === 'string' && payload.nombre.trim()
          ? payload.nombre.trim().slice(0, 100)
          : 'Cliente en salón';

      const personas =
        payload?.cantidadPersonas !== undefined
          ? Number(payload.cantidadPersonas)
          : mesa.capacidad;

      if (
        !Number.isInteger(personas) ||
        personas <= 0 ||
        personas > mesa.capacidad
      ) {
        throw new AppError(
          400,
          `La cantidad de personas debe estar entre 1 y ${mesa.capacidad}.`,
        );
      }

      const cliente = await tx.cliente.upsert({
        where: { correo: 'walkin@mesaclick.local' },
        update: { nombre: nombreCliente },
        create: {
          nombre: nombreCliente,
          telefono: '809-000-0000',
          correo: 'walkin@mesaclick.local',
        },
      });

      const reserva = await tx.reserva.create({
        data: {
          idCliente: cliente.idCliente,
          idMesa: mesa.idMesa,
          idUsuario,
          inicio: ahora,
          fin,
          cantidadPersonas: personas,
          estado: EstadoReserva.OCUPADA,
        },
      });

      await tx.historial.create({
        data: {
          idReserva: reserva.idReserva,
          idUsuario,
          resultado: ResultadoHistorial.ASISTIO,
          fechaRegistro: ahora,
        },
      });

      return {
        idMesa: mesa.idMesa,
        numero: mesa.numero,
        estado: 'OCUPADA' as const,
        idReserva: reserva.idReserva,
      };
    });

    emitTableStatusUpdate({ idMesa: resultado.idMesa, estado: 'OCUPADA' });
    return resultado;
  }
}
