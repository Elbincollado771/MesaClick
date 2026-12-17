import { EstadoReserva, ResultadoHistorial } from '@prisma/client';
import { prisma } from '../../config/prisma';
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

    return prisma.$transaction(async (tx) => {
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
  }
}
