import crypto from 'crypto';
import {
  Cliente,
  EstadoReserva,
  Mesa,
  Reserva,
  ResultadoHistorial,
  Usuario,
} from '@prisma/client';
import { prisma } from '../../config/prisma';
import { emitTableStatusUpdate } from '../../realtime/socket';
import { AppError } from '../../utils/app-error';
import { NotificationsService } from '../notifications/notifications.service';
import {
  HORARIOS_BASE,
  RESERVATION_DURATION_MINUTES,
  addMinutes,
  endOfDayUTC,
  formatFechaUTC,
  formatHoraUTC,
  nowRDAsUTC,
  parseFechaHoraUTC,
  startOfDayUTC,
} from '../../utils/date';

type ReservaConRelaciones = Reserva & {
  cliente: Cliente;
  mesa: Mesa;
  usuario?: Usuario | null;
};

const RESERVA_INCLUDE = {
  cliente: true,
  mesa: true,
  usuario: true,
} as const;

const notificationsService = new NotificationsService();

function parseReservaId(raw: string): number {
  const limpio = raw
    .trim()
    .toUpperCase()
    .replace(/^MC-0*/, '');
  const id = Number(limpio);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(400, 'Identificador de reserva no válido.');
  }
  return id;
}

function formatCodigo(idReserva: number): string {
  return `MC-${String(idReserva).padStart(4, '0')}`;
}

function hashToken(tokenRaw: string): string {
  const limpio = tokenRaw.trim();
  if (!limpio) {
    throw new AppError(400, 'Token de reserva requerido.');
  }
  return crypto.createHash('sha256').update(limpio).digest('hex');
}

function toReservaDTO(r: ReservaConRelaciones) {
  return {
    idReserva: r.idReserva,
    codigo: formatCodigo(r.idReserva),
    nombre: r.cliente.nombre,
    telefono: r.cliente.telefono,
    correo: r.cliente.correo,
    fecha: formatFechaUTC(r.inicio),
    hora: formatHoraUTC(r.inicio),
    cantidadPersonas: r.cantidadPersonas,
    estado: r.estado,
    registradoPor: r.usuario?.nombre ?? null,
    mesa: {
      idMesa: r.mesa.idMesa,
      numero: r.mesa.numero,
      capacidad: r.mesa.capacidad,
    },
  };
}

export class ReservationsService {
  async listByDate(fechaRaw?: unknown) {
    const fecha =
      typeof fechaRaw === 'string' && fechaRaw.trim()
        ? fechaRaw.trim()
        : formatFechaUTC(nowRDAsUTC());

    const diaInicio = startOfDayUTC(fecha);
    const diaFin = endOfDayUTC(fecha);

    const reservas = await prisma.reserva.findMany({
      where: {
        inicio: { gte: diaInicio, lte: diaFin },
      },
      include: RESERVA_INCLUDE,
      orderBy: { inicio: 'asc' },
    });

    return reservas.map(toReservaDTO);
  }

  async getAvailability(fechaRaw: unknown, personasRaw: unknown) {
    const fecha = typeof fechaRaw === 'string' ? fechaRaw.trim() : '';
    const personas = Number(personasRaw);

    if (!fecha) {
      throw new AppError(400, 'Debes indicar la fecha (YYYY-MM-DD).');
    }
    if (!Number.isInteger(personas) || personas <= 0) {
      throw new AppError(
        400,
        'La cantidad de personas debe ser un entero positivo.',
      );
    }

    const diaInicio = startOfDayUTC(fecha);
    const diaFin = endOfDayUTC(fecha);
    const ahora = nowRDAsUTC();

    const mesasCandidatas = await prisma.mesa.findMany({
      where: { activa: true, capacidad: { gte: personas } },
      select: { idMesa: true },
    });

    if (mesasCandidatas.length === 0) {
      return {
        fecha,
        cantidadPersonas: personas,
        horariosDisponibles: [...HORARIOS_BASE],
        horariosLlenos: [...HORARIOS_BASE],
      };
    }

    const idsMesas = mesasCandidatas.map((m) => m.idMesa);
    const reservasDia = await prisma.reserva.findMany({
      where: {
        idMesa: { in: idsMesas },
        estado: {
          in: [
            EstadoReserva.PENDIENTE,
            EstadoReserva.CONFIRMADA,
            EstadoReserva.OCUPADA,
          ],
        },
        inicio: { lte: diaFin },
        fin: { gte: diaInicio },
      },
      select: { idMesa: true, inicio: true, fin: true },
    });

    const horariosLlenos: string[] = [];

    for (const hora of HORARIOS_BASE) {
      const slotInicio = parseFechaHoraUTC(fecha, hora);
      const slotFin = addMinutes(slotInicio, RESERVATION_DURATION_MINUTES);

      if (slotInicio < ahora) {
        horariosLlenos.push(hora);
        continue;
      }

      const hayMesaLibre = idsMesas.some((idMesa) => {
        const tieneSolape = reservasDia.some(
          (r) =>
            r.idMesa === idMesa && r.inicio < slotFin && r.fin > slotInicio,
        );
        return !tieneSolape;
      });

      if (!hayMesaLibre) {
        horariosLlenos.push(hora);
      }
    }

    return {
      fecha,
      cantidadPersonas: personas,
      horariosDisponibles: [...HORARIOS_BASE],
      horariosLlenos,
    };
  }

  async createReservation(
    body: Record<string, unknown>,
    idUsuario: number | null = null,
  ) {
    const nombre = typeof body?.nombre === 'string' ? body.nombre.trim() : '';
    const telefono =
      typeof body?.telefono === 'string' ? body.telefono.trim() : '';
    const correo =
      typeof body?.correo === 'string' ? body.correo.trim().toLowerCase() : '';
    const fecha = typeof body?.fecha === 'string' ? body.fecha.trim() : '';
    const hora = typeof body?.hora === 'string' ? body.hora.trim() : '';
    const cantidadPersonas = Number(body?.cantidadPersonas);

    if (!nombre || nombre.length > 100) {
      throw new AppError(
        400,
        'El nombre es obligatorio (máximo 100 caracteres).',
      );
    }
    if (!telefono || !/^[0-9+\-\s()]{7,20}$/.test(telefono)) {
      throw new AppError(400, 'Teléfono no válido (7 a 20 caracteres).');
    }
    if (!correo || correo.length > 150 || !/^\S+@\S+\.\S+$/.test(correo)) {
      throw new AppError(400, 'Correo electrónico no válido.');
    }
    if (!Number.isInteger(cantidadPersonas) || cantidadPersonas <= 0) {
      throw new AppError(
        400,
        'La cantidad de personas debe ser mayor que cero.',
      );
    }

    const inicio = parseFechaHoraUTC(fecha, hora);
    const fin = addMinutes(inicio, RESERVATION_DURATION_MINUTES);
    const ahora = nowRDAsUTC();

    if (inicio < ahora) {
      throw new AppError(
        400,
        'No se puede crear una reserva en una fecha u hora pasada.',
      );
    }

    const { creada, tokenRaw } = await prisma.$transaction(
      async (tx) => {
        // Bloqueo pesimista (FOR UPDATE) en orden determinista para evitar dobles reservas concurrentes
        await tx.$queryRaw`SELECT id_mesa FROM mesas WHERE activa = true AND capacidad >= ${cantidadPersonas} ORDER BY id_mesa ASC FOR UPDATE`;

        // Best-fit: ordena por menor capacidad suficiente primero
        const candidatas = await tx.mesa.findMany({
          where: { activa: true, capacidad: { gte: cantidadPersonas } },
          orderBy: [{ capacidad: 'asc' }, { numero: 'asc' }],
        });

        if (candidatas.length === 0) {
          throw new AppError(
            400,
            'No contamos con mesas con capacidad para ese grupo.',
          );
        }

        const ocupadas = await tx.reserva.findMany({
          where: {
            idMesa: { in: candidatas.map((m) => m.idMesa) },
            estado: {
              in: [
                EstadoReserva.PENDIENTE,
                EstadoReserva.CONFIRMADA,
                EstadoReserva.OCUPADA,
              ],
            },
            inicio: { lt: fin },
            fin: { gt: inicio },
          },
          select: { idMesa: true },
        });

        const idsOcupadas = new Set(ocupadas.map((o) => o.idMesa));
        const mesaAsignada = candidatas.find((m) => !idsOcupadas.has(m.idMesa));

        if (!mesaAsignada) {
          throw new AppError(
            409,
            'No hay mesas disponibles para ese horario. Por favor selecciona otra hora.',
          );
        }

        // Reutiliza o crea el cliente por su correo UNIQUE
        const cliente = await tx.cliente.upsert({
          where: { correo },
          update: { nombre, telefono },
          create: { nombre, telefono, correo },
        });

        const tokenGenerado = crypto.randomBytes(24).toString('hex');
        const tokenHash = crypto
          .createHash('sha256')
          .update(tokenGenerado)
          .digest('hex');

        const reservaCreada = await tx.reserva.create({
          data: {
            idCliente: cliente.idCliente,
            idMesa: mesaAsignada.idMesa,
            idUsuario,
            inicio,
            fin,
            cantidadPersonas,
            estado: EstadoReserva.PENDIENTE,
            tokenHash,
            tokenExpira: inicio,
          },
          include: RESERVA_INCLUDE,
        });

        return { creada: reservaCreada, tokenRaw: tokenGenerado };
      },
      { timeout: 10000 },
    );

    emitTableStatusUpdate({ idMesa: creada.idMesa, estado: 'RESERVADA' });

    const correoInfo = await notificationsService.sendReservationEmail({
      correo: creada.cliente.correo,
      nombre: creada.cliente.nombre,
      codigo: formatCodigo(creada.idReserva),
      fecha: formatFechaUTC(creada.inicio),
      hora: formatHoraUTC(creada.inicio),
      cantidadPersonas: creada.cantidadPersonas,
      mesaNumero: creada.mesa.numero,
      token: tokenRaw,
    });

    return {
      ...toReservaDTO(creada),
      token: tokenRaw,
      emailEnviado: correoInfo.enviado,
      ...(correoInfo.previewUrl
        ? { emailPreviewUrl: correoInfo.previewUrl }
        : {}),
    };
  }

  async updateReservation(idParam: string, body: Record<string, unknown>) {
    const idReserva = parseReservaId(idParam);
    const fecha = typeof body?.fecha === 'string' ? body.fecha.trim() : '';
    const hora = typeof body?.hora === 'string' ? body.hora.trim() : '';
    const cantidadPersonas = Number(body?.cantidadPersonas);

    if (!Number.isInteger(cantidadPersonas) || cantidadPersonas <= 0) {
      throw new AppError(
        400,
        'La cantidad de personas debe ser mayor que cero.',
      );
    }

    const inicio = parseFechaHoraUTC(fecha, hora);
    const fin = addMinutes(inicio, RESERVATION_DURATION_MINUTES);
    const ahora = nowRDAsUTC();

    if (inicio < ahora) {
      throw new AppError(
        400,
        'No se puede reprogramar una reserva a una fecha u hora pasada.',
      );
    }

    const { actualizada, idMesaAnterior } = await prisma.$transaction(
      async (tx) => {
        const actual = await tx.reserva.findUnique({ where: { idReserva } });

        if (!actual) {
          throw new AppError(404, 'Reserva no encontrada.');
        }

        if (
          actual.estado !== EstadoReserva.PENDIENTE &&
          actual.estado !== EstadoReserva.CONFIRMADA
        ) {
          throw new AppError(
            409,
            `No se puede cambiar una reserva en estado ${actual.estado}.`,
          );
        }

        // Bloqueo de filas en InnoDB para serializar modificaciones concurrentes
        await tx.$queryRaw`SELECT id_mesa FROM mesas WHERE activa = true AND capacidad >= ${cantidadPersonas} ORDER BY id_mesa ASC FOR UPDATE`;

        const candidatas = await tx.mesa.findMany({
          where: { activa: true, capacidad: { gte: cantidadPersonas } },
          orderBy: [{ capacidad: 'asc' }, { numero: 'asc' }],
        });

        if (candidatas.length === 0) {
          throw new AppError(
            400,
            'No contamos con mesas con capacidad para ese grupo.',
          );
        }

        const ocupadas = await tx.reserva.findMany({
          where: {
            idReserva: { not: idReserva },
            idMesa: { in: candidatas.map((m) => m.idMesa) },
            estado: {
              in: [
                EstadoReserva.PENDIENTE,
                EstadoReserva.CONFIRMADA,
                EstadoReserva.OCUPADA,
              ],
            },
            inicio: { lt: fin },
            fin: { gt: inicio },
          },
          select: { idMesa: true },
        });

        const idsOcupadas = new Set(ocupadas.map((o) => o.idMesa));
        const mesaAsignada = candidatas.find((m) => !idsOcupadas.has(m.idMesa));

        if (!mesaAsignada) {
          throw new AppError(
            409,
            'No hay mesas disponibles para ese horario. Por favor selecciona otra hora.',
          );
        }

        const updated = await tx.reserva.update({
          where: { idReserva },
          data: {
            idMesa: mesaAsignada.idMesa,
            inicio,
            fin,
            cantidadPersonas,
            ...(actual.tokenHash ? { tokenExpira: inicio } : {}),
          },
          include: RESERVA_INCLUDE,
        });

        return { actualizada: updated, idMesaAnterior: actual.idMesa };
      },
      { timeout: 10000 },
    );

    if (idMesaAnterior !== actualizada.idMesa) {
      emitTableStatusUpdate({ idMesa: idMesaAnterior, estado: 'LIBRE' });
    }
    emitTableStatusUpdate({ idMesa: actualizada.idMesa, estado: 'RESERVADA' });

    return toReservaDTO(actualizada);
  }

  async getById(idParam: string) {
    const idReserva = parseReservaId(idParam);
    const reserva = await prisma.reserva.findUnique({
      where: { idReserva },
      include: RESERVA_INCLUDE,
    });

    if (!reserva) {
      throw new AppError(404, 'Reserva no encontrada.');
    }

    return toReservaDTO(reserva);
  }

  async getByToken(tokenRaw: string) {
    const tokenHash = hashToken(tokenRaw);
    const reserva = await prisma.reserva.findUnique({
      where: { tokenHash },
      include: RESERVA_INCLUDE,
    });

    if (!reserva) {
      throw new AppError(404, 'Enlace de reserva no válido o no encontrado.');
    }

    return toReservaDTO(reserva);
  }

  async confirmByToken(tokenRaw: string) {
    const tokenHash = hashToken(tokenRaw);
    const reserva = await prisma.reserva.findUnique({
      where: { tokenHash },
      include: RESERVA_INCLUDE,
    });

    if (!reserva) {
      throw new AppError(404, 'Enlace de reserva no válido o no encontrado.');
    }

    if (reserva.estado === EstadoReserva.CONFIRMADA) {
      return toReservaDTO(reserva);
    }

    if (reserva.estado !== EstadoReserva.PENDIENTE) {
      throw new AppError(
        409,
        `No se puede confirmar una reserva en estado ${reserva.estado}.`,
      );
    }

    if (reserva.tokenExpira && reserva.tokenExpira < nowRDAsUTC()) {
      throw new AppError(410, 'Este enlace de confirmación ha expirado.');
    }

    const actualizada = await prisma.reserva.update({
      where: { idReserva: reserva.idReserva },
      data: { estado: EstadoReserva.CONFIRMADA },
      include: RESERVA_INCLUDE,
    });

    emitTableStatusUpdate({ idMesa: actualizada.idMesa, estado: 'RESERVADA' });
    return toReservaDTO(actualizada);
  }

  async cancelByToken(tokenRaw: string) {
    const tokenHash = hashToken(tokenRaw);
    const reserva = await prisma.reserva.findUnique({
      where: { tokenHash },
    });

    if (!reserva) {
      throw new AppError(404, 'Enlace de reserva no válido o no encontrado.');
    }

    if (reserva.estado === EstadoReserva.CANCELADA) {
      throw new AppError(409, 'Esta reserva ya fue cancelada.');
    }

    if (
      reserva.estado !== EstadoReserva.PENDIENTE &&
      reserva.estado !== EstadoReserva.CONFIRMADA
    ) {
      throw new AppError(
        409,
        `No se puede cancelar una reserva en estado ${reserva.estado}.`,
      );
    }

    if (reserva.tokenExpira && reserva.tokenExpira < nowRDAsUTC()) {
      throw new AppError(410, 'Este enlace de cancelación ha expirado.');
    }

    const actualizada = await prisma.reserva.update({
      where: { idReserva: reserva.idReserva },
      data: { estado: EstadoReserva.CANCELADA },
      include: RESERVA_INCLUDE,
    });

    emitTableStatusUpdate({ idMesa: actualizada.idMesa, estado: 'LIBRE' });
    return toReservaDTO(actualizada);
  }

  async cancelByCustomer(idParam: string) {
    const idReserva = parseReservaId(idParam);

    const reserva = await prisma.reserva.findUnique({
      where: { idReserva },
    });

    if (!reserva) {
      throw new AppError(404, 'Reserva no encontrada.');
    }

    if (reserva.estado === EstadoReserva.CANCELADA) {
      throw new AppError(409, 'Esta reserva ya fue cancelada.');
    }

    if (
      reserva.estado !== EstadoReserva.PENDIENTE &&
      reserva.estado !== EstadoReserva.CONFIRMADA
    ) {
      throw new AppError(
        409,
        `No se puede cancelar una reserva en estado ${reserva.estado}.`,
      );
    }

    const actualizada = await prisma.reserva.update({
      where: { idReserva },
      data: { estado: EstadoReserva.CANCELADA },
      include: RESERVA_INCLUDE,
    });

    emitTableStatusUpdate({ idMesa: actualizada.idMesa, estado: 'LIBRE' });
    return toReservaDTO(actualizada);
  }

  async changeStatusByStaff(
    idParam: string,
    rawInput: unknown,
    idUsuario: number,
  ) {
    const idReserva = parseReservaId(idParam);
    const valor =
      typeof rawInput === 'string' ? rawInput.trim().toUpperCase() : '';

    let nuevoEstado: EstadoReserva;
    let resultadoHistorial: ResultadoHistorial;
    let estadosPermitidos: EstadoReserva[];

    if (valor === 'LLEGADA' || valor === 'OCUPADA') {
      nuevoEstado = EstadoReserva.OCUPADA;
      resultadoHistorial = ResultadoHistorial.ASISTIO;
      estadosPermitidos = [EstadoReserva.PENDIENTE, EstadoReserva.CONFIRMADA];
    } else if (valor === 'NO_ASISTIO') {
      nuevoEstado = EstadoReserva.NO_ASISTIO;
      resultadoHistorial = ResultadoHistorial.NO_ASISTIO;
      estadosPermitidos = [EstadoReserva.PENDIENTE, EstadoReserva.CONFIRMADA];
    } else if (valor === 'LIBERAR' || valor === 'FINALIZADA') {
      nuevoEstado = EstadoReserva.FINALIZADA;
      resultadoHistorial = ResultadoHistorial.ASISTIO;
      estadosPermitidos = [EstadoReserva.OCUPADA];
    } else {
      throw new AppError(
        400,
        'Acción o estado no válido. Usa LLEGADA, NO_ASISTIO o LIBERAR.',
      );
    }

    const ahora = nowRDAsUTC();

    const resultado = await prisma.$transaction(async (tx) => {
      const actual = await tx.reserva.findUnique({
        where: { idReserva },
      });

      if (!actual) {
        throw new AppError(404, 'Reserva no encontrada.');
      }

      if (!estadosPermitidos.includes(actual.estado)) {
        throw new AppError(
          409,
          `No se puede pasar de ${actual.estado} a ${nuevoEstado}.`,
        );
      }

      const actualizada = await tx.reserva.update({
        where: { idReserva },
        data: {
          estado: nuevoEstado,
          idUsuario: actual.idUsuario ?? idUsuario,
        },
        include: RESERVA_INCLUDE,
      });

      // Upsert respeta el UNIQUE(id_reserva) de HISTORIAL cuando pasa LLEGADA -> LIBERAR.
      // Al liberar la mesa se conserva la fecha y el usuario de la llegada original:
      // solo se actualiza el resultado, para no alterar el historial de asistencia.
      const historial = await tx.historial.upsert({
        where: { idReserva },
        update: {
          resultado: resultadoHistorial,
        },
        create: {
          idReserva,
          idUsuario,
          resultado: resultadoHistorial,
          fechaRegistro: ahora,
        },
      });

      return {
        idMesa: actualizada.idMesa,
        reserva: toReservaDTO(actualizada),
        historial: {
          idHistorial: historial.idHistorial,
          idReserva: historial.idReserva,
          resultado: historial.resultado,
        },
      };
    });

    emitTableStatusUpdate({
      idMesa: resultado.idMesa,
      estado: nuevoEstado === EstadoReserva.OCUPADA ? 'OCUPADA' : 'LIBRE',
    });

    return {
      reserva: resultado.reserva,
      historial: resultado.historial,
    };
  }
}
