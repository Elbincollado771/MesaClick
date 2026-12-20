import assert from 'node:assert/strict';
import { after, describe, it } from 'node:test';
import { prisma } from '../src/config/prisma';
import { ReservationsService } from '../src/modules/reservations/reservations.service';
import { AppError } from '../src/utils/app-error';
import { formatFechaUTC, nowRDAsUTC } from '../src/utils/date';

process.env.DISABLE_EMAIL = 'true';

const service = new ReservationsService();
const reservasCreadas: number[] = [];
const correosPrueba = new Set<string>();

function fechaFutura(dias: number): string {
  const base = nowRDAsUTC();
  const futura = new Date(
    Date.UTC(
      base.getUTCFullYear(),
      base.getUTCMonth(),
      base.getUTCDate() + dias,
    ),
  );
  return formatFechaUTC(futura);
}

after(async () => {
  if (reservasCreadas.length > 0) {
    await prisma.reserva.deleteMany({
      where: { idReserva: { in: reservasCreadas } },
    });
  }
  if (correosPrueba.size > 0) {
    await prisma.cliente.deleteMany({
      where: { correo: { in: [...correosPrueba] } },
    });
  }
  await prisma.$disconnect();
});

describe('Motor de asignación, concurrencia y gestión por token', () => {
  it('asigna mesas con best-fit y rechaza solapamientos (409)', async () => {
    const fecha = fechaFutura(30);
    const mesasGrandes = await prisma.mesa.findMany({
      where: { activa: true, capacidad: { gte: 6 } },
      orderBy: [{ capacidad: 'asc' }, { numero: 'asc' }],
    });
    assert.ok(
      mesasGrandes.length >= 1,
      'Debe existir al menos una mesa activa de capacidad >= 6 en la BD',
    );

    const idsAsignados: number[] = [];

    for (let i = 0; i < mesasGrandes.length; i += 1) {
      const correo = `bestfit-${Date.now()}-${i}@test.mesaclick.local`;
      correosPrueba.add(correo);
      const res = await service.createReservation({
        nombre: `Cliente BestFit ${i + 1}`,
        telefono: '809-555-1000',
        correo,
        fecha,
        hora: '19:00',
        cantidadPersonas: 6,
      });
      reservasCreadas.push(res.idReserva);
      idsAsignados.push(res.mesa.idMesa);

      if (i === 0) {
        assert.equal(res.mesa.capacidad, mesasGrandes[0].capacidad);
      }
      assert.ok(res.token.length >= 32, 'Debe devolver token de gestión');
    }

    assert.equal(new Set(idsAsignados).size, mesasGrandes.length);

    const correoExtra = `solape-${Date.now()}@test.mesaclick.local`;
    correosPrueba.add(correoExtra);
    await assert.rejects(
      () =>
        service.createReservation({
          nombre: 'Cliente Solapado',
          telefono: '809-555-1099',
          correo: correoExtra,
          fecha,
          hora: '19:30',
          cantidadPersonas: 6,
        }),
      (err: unknown) => err instanceof AppError && err.statusCode === 409,
    );
  });

  it('impide dobles reservas en peticiones concurrentes simultáneas', async () => {
    const fecha = fechaFutura(35);
    const mesasGrandes = await prisma.mesa.findMany({
      where: { activa: true, capacidad: { gte: 6 } },
    });
    const disponibles = mesasGrandes.length;
    const totalPeticiones = disponibles + 3;

    const promesas = Array.from({ length: totalPeticiones }, (_, i) => {
      const correo = `concurrente-${Date.now()}-${i}@test.mesaclick.local`;
      correosPrueba.add(correo);
      return service.createReservation({
        nombre: `Concurrencia ${i + 1}`,
        telefono: '809-555-2000',
        correo,
        fecha,
        hora: '20:00',
        cantidadPersonas: 6,
      });
    });

    const resultados = await Promise.allSettled(promesas);
    const exitosas = resultados
      .filter((r) => r.status === 'fulfilled')
      .map((r) => r.value);
    const rechazadas = resultados
      .filter((r) => r.status === 'rejected')
      .map((r) => r.reason);

    for (const r of exitosas) {
      reservasCreadas.push(r.idReserva);
    }

    assert.equal(
      exitosas.length,
      disponibles,
      `Deben crearse exactamente ${disponibles} reservas`,
    );
    assert.equal(
      new Set(exitosas.map((r) => r.mesa.idMesa)).size,
      disponibles,
      'Ninguna mesa puede recibir dos reservas al mismo tiempo',
    );
    assert.equal(rechazadas.length, 3);
    for (const err of rechazadas) {
      assert.ok(err instanceof AppError && err.statusCode === 409);
    }
  });

  it('permite consultar, confirmar y cancelar una reserva mediante su token', async () => {
    const fecha = fechaFutura(40);
    const correo = `token-${Date.now()}@test.mesaclick.local`;
    correosPrueba.add(correo);

    const creada = await service.createReservation({
      nombre: 'Cliente Token',
      telefono: '809-555-3000',
      correo,
      fecha,
      hora: '18:30',
      cantidadPersonas: 2,
    });
    reservasCreadas.push(creada.idReserva);

    const consultada = await service.getByToken(creada.token);
    assert.equal(consultada.idReserva, creada.idReserva);
    assert.equal(consultada.estado, 'PENDIENTE');

    const confirmada = await service.confirmByToken(creada.token);
    assert.equal(confirmada.estado, 'CONFIRMADA');

    const cancelada = await service.cancelByToken(creada.token);
    assert.equal(cancelada.estado, 'CANCELADA');

    await assert.rejects(
      () => service.getByToken('token-que-no-existe'),
      (err: unknown) => err instanceof AppError && err.statusCode === 404,
    );
  });
});
