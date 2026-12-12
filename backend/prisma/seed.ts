import bcrypt from 'bcryptjs';
import { PrismaClient, RolUsuario } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('Admin123*', 10);

  await prisma.usuario.upsert({
    where: { correo: 'admin@mesaclick.local' },
    update: {},
    create: {
      nombre: 'Administrador MesaClick',
      correo: 'admin@mesaclick.local',
      contrasenaHash: passwordHash,
      rol: RolUsuario.ADMIN,
    },
  });

  const mesas = [
    { numero: 1, capacidad: 2 },
    { numero: 2, capacidad: 2 },
    { numero: 3, capacidad: 4 },
    { numero: 4, capacidad: 4 },
    { numero: 5, capacidad: 6 },
    { numero: 6, capacidad: 8 },
  ];

  for (const mesa of mesas) {
    await prisma.mesa.upsert({
      where: { numero: mesa.numero },
      update: {},
      create: mesa,
    });
  }

  console.log('Seed inicial de MesaClick completado.');
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
