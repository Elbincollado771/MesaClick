import { ResultadoHistorial } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { formatFechaHoraUTC } from '../../utils/date';

export class HistoryService {
  async listHistory(resultadoFiltro?: string, busqueda?: string) {
    const whereResultado =
      resultadoFiltro === 'ASISTIO' || resultadoFiltro === 'NO_ASISTIO'
        ? (resultadoFiltro as ResultadoHistorial)
        : undefined;

    const texto = busqueda?.trim();

    const registros = await prisma.historial.findMany({
      where: {
        ...(whereResultado ? { resultado: whereResultado } : {}),
        ...(texto
          ? {
              reserva: {
                cliente: {
                  nombre: { contains: texto },
                },
              },
            }
          : {}),
      },
      include: {
        reserva: {
          include: {
            cliente: true,
            mesa: true,
          },
        },
        usuario: true,
      },
      orderBy: { fechaRegistro: 'desc' },
    });

    return registros.map((h) => ({
      idHistorial: h.idHistorial,
      idReserva: h.idReserva,
      cliente: h.reserva.cliente.nombre,
      correoCliente: h.reserva.cliente.correo,
      mesa: h.reserva.mesa.numero,
      fecha: formatFechaHoraUTC(h.fechaRegistro),
      resultado: h.resultado,
      registradoPor: h.usuario.nombre,
    }));
  }
}
