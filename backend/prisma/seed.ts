import {
  EstadoReserva,
  PrismaClient,
  ResultadoHistorial,
  RolUsuario,
} from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

function fechaConOffsetDias(offsetDias: number, horaHHMM: string): Date {
  const base = new Date();
  const d = new Date(
    Date.UTC(base.getFullYear(), base.getMonth(), base.getDate() + offsetDias),
  );
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return new Date(`${y}-${m}-${day}T${horaHHMM}:00.000Z`);
}

async function main() {
  const passwordHash = await bcrypt.hash('mesaclick123', 10);

  const admin = await prisma.usuario.upsert({
    where: { correo: 'admin@mesaclick.do' },
    update: {
      nombre: 'Elbin Collado',
      passwordHash,
      rol: RolUsuario.ADMIN,
      activo: true,
    },
    create: {
      nombre: 'Elbin Collado',
      correo: 'admin@mesaclick.do',
      passwordHash,
      rol: RolUsuario.ADMIN,
      activo: true,
    },
  });

  const recepcion = await prisma.usuario.upsert({
    where: { correo: 'recepcion@mesaclick.do' },
    update: {
      nombre: 'María Rodríguez',
      passwordHash,
      rol: RolUsuario.PERSONAL,
      activo: true,
    },
    create: {
      nombre: 'María Rodríguez',
      correo: 'recepcion@mesaclick.do',
      passwordHash,
      rol: RolUsuario.PERSONAL,
      activo: true,
    },
  });

  const salon = await prisma.usuario.upsert({
    where: { correo: 'salon@mesaclick.do' },
    update: {
      nombre: 'Carlos Santana',
      passwordHash,
      rol: RolUsuario.PERSONAL,
      activo: true,
    },
    create: {
      nombre: 'Carlos Santana',
      correo: 'salon@mesaclick.do',
      passwordHash,
      rol: RolUsuario.PERSONAL,
      activo: true,
    },
  });

  const datosClientes = [
    {
      nombre: 'Ana Martínez',
      telefono: '809-555-0101',
      correo: 'ana.martinez@correo.com',
    },
    {
      nombre: 'Luis Gómez',
      telefono: '809-555-0102',
      correo: 'luis.gomez@correo.com',
    },
    {
      nombre: 'Sofía Pérez',
      telefono: '829-555-0103',
      correo: 'sofia.perez@correo.com',
    },
    {
      nombre: 'Pedro Castillo',
      telefono: '849-555-0104',
      correo: 'pedro.castillo@correo.com',
    },
  ];

  const clientes = await Promise.all(
    datosClientes.map((c) =>
      prisma.cliente.upsert({
        where: { correo: c.correo },
        update: { nombre: c.nombre, telefono: c.telefono },
        create: c,
      }),
    ),
  );

  const datosMesas = [
    { numero: 1, capacidad: 2 },
    { numero: 2, capacidad: 2 },
    { numero: 3, capacidad: 4 },
    { numero: 4, capacidad: 4 },
    { numero: 5, capacidad: 6 },
    { numero: 6, capacidad: 8 },
  ];

  const mesas = await Promise.all(
    datosMesas.map((m) =>
      prisma.mesa.upsert({
        where: { numero: m.numero },
        update: { capacidad: m.capacidad, activa: true },
        create: { ...m, activa: true },
      }),
    ),
  );

  const totalReservas = await prisma.reserva.count();
  if (totalReservas === 0) {
    // 3 reservas pasadas para poblar HISTORIAL
    const r1 = await prisma.reserva.create({
      data: {
        idCliente: clientes[0].idCliente,
        idMesa: mesas[0].idMesa,
        inicio: fechaConOffsetDias(-2, '19:00'),
        fin: fechaConOffsetDias(-2, '20:30'),
        cantidadPersonas: 2,
        estado: EstadoReserva.FINALIZADA,
      },
    });

    const r2 = await prisma.reserva.create({
      data: {
        idCliente: clientes[1].idCliente,
        idMesa: mesas[2].idMesa,
        idUsuario: recepcion.idUsuario,
        inicio: fechaConOffsetDias(-2, '20:00'),
        fin: fechaConOffsetDias(-2, '21:30'),
        cantidadPersonas: 4,
        estado: EstadoReserva.NO_ASISTIO,
      },
    });

    const r3 = await prisma.reserva.create({
      data: {
        idCliente: clientes[2].idCliente,
        idMesa: mesas[4].idMesa,
        inicio: fechaConOffsetDias(-1, '19:30'),
        fin: fechaConOffsetDias(-1, '21:00'),
        cantidadPersonas: 5,
        estado: EstadoReserva.FINALIZADA,
      },
    });

    // 3 reservas de HOY para que el plano muestre LIBRE, RESERVADA y OCUPADA al abrir
    await prisma.reserva.create({
      data: {
        idCliente: clientes[3].idCliente,
        idMesa: mesas[3].idMesa,
        inicio: fechaConOffsetDias(0, '20:00'),
        fin: fechaConOffsetDias(0, '21:30'),
        cantidadPersonas: 3,
        estado: EstadoReserva.CONFIRMADA,
      },
    });

    await prisma.reserva.create({
      data: {
        idCliente: clientes[0].idCliente,
        idMesa: mesas[1].idMesa,
        idUsuario: salon.idUsuario,
        inicio: fechaConOffsetDias(0, '21:00'),
        fin: fechaConOffsetDias(0, '22:30'),
        cantidadPersonas: 2,
        estado: EstadoReserva.PENDIENTE,
      },
    });

    const r6 = await prisma.reserva.create({
      data: {
        idCliente: clientes[2].idCliente,
        idMesa: mesas[2].idMesa,
        idUsuario: salon.idUsuario,
        inicio: fechaConOffsetDias(0, '19:30'),
        fin: fechaConOffsetDias(0, '21:00'),
        cantidadPersonas: 4,
        estado: EstadoReserva.OCUPADA,
      },
    });

    await prisma.historial.createMany({
      data: [
        {
          idReserva: r1.idReserva,
          idUsuario: recepcion.idUsuario,
          resultado: ResultadoHistorial.ASISTIO,
          fechaRegistro: fechaConOffsetDias(-2, '19:05'),
        },
        {
          idReserva: r2.idReserva,
          idUsuario: recepcion.idUsuario,
          resultado: ResultadoHistorial.NO_ASISTIO,
          fechaRegistro: fechaConOffsetDias(-2, '20:20'),
        },
        {
          idReserva: r3.idReserva,
          idUsuario: salon.idUsuario,
          resultado: ResultadoHistorial.ASISTIO,
          fechaRegistro: fechaConOffsetDias(-1, '19:35'),
        },
        {
          idReserva: r6.idReserva,
          idUsuario: salon.idUsuario,
          resultado: ResultadoHistorial.ASISTIO,
          fechaRegistro: fechaConOffsetDias(0, '19:32'),
        },
      ],
    });
  }

  console.log(`Seed completado (admin: ${admin.correo} / clave: mesaclick123)`);
  console.log(
    `Hash bcrypt generado (para copiar a database/seed.sql si deseas): ${passwordHash}`,
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
