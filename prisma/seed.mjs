// Crea el usuario administrador inicial y un técnico de prueba
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // Contraseña cifrada para ambos usuarios
  const hash = await bcrypt.hash("admin123", 10);

  // upsert: crea el usuario solo si no existe
  await prisma.usuario.upsert({
    where: { email: "admin@cym.pe" },
    update: {},
    create: { nombre: "Administrador", email: "admin@cym.pe", password: hash, rol: "ADMIN" },
  });

  await prisma.usuario.upsert({
    where: { email: "tecnico@cym.pe" },
    update: {},
    create: { nombre: "Luis Pérez", email: "tecnico@cym.pe", password: hash, rol: "TECNICO" },
  });

  console.log("Usuarios creados: admin@cym.pe / tecnico@cym.pe (clave: admin123)");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
