        idMesa: mesas[1].idMesa,
        idUsuario: salon.idUsuario,
        inicio: new Date('2026-12-15T21:00:00'),
        fin: new Date('2026-12-15T22:30:00'),
        cantidadPersonas: 2,
        estado: EstadoReserva.PENDIENTE,
      },
    });

    await prisma.historial.createMany({
      data: [
        {
          idReserva: r1.idReserva,
          idUsuario: recepcion.idUsuario,
          resultado: ResultadoHistorial.ASISTIO,
          fechaRegistro: new Date('2026-12-12T19:05:00'),
        },
        {
          idReserva: r2.idReserva,
          idUsuario: recepcion.idUsuario,
          resultado: ResultadoHistorial.NO_ASISTIO,
          fechaRegistro: new Date('2026-12-12T20:20:00'),
        },
        {
          idReserva: r3.idReserva,
          idUsuario: salon.idUsuario,
          resultado: ResultadoHistorial.ASISTIO,
          fechaRegistro: new Date('2026-12-13T19:35:00'),
        },
      ],
    });
  }

  console.log(`Seed completado (admin id=${admin.idUsuario}).`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
