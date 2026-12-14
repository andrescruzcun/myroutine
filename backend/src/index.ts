import { app } from './app.js';
import { env } from './config/env.js';
import { prisma } from './config/prisma.js';

const servidor = app.listen(env.PORT, () => {
  console.log(`API MyRoutine escuchando en http://localhost:${env.PORT}/api`);
});

// Cierre ordenado: deja de aceptar conexiones y libera la conexión a la base de datos.
async function cerrar(senal: string) {
  console.log(`${senal} recibido, cerrando el servidor...`);
  servidor.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on('SIGINT', () => cerrar('SIGINT'));
process.on('SIGTERM', () => cerrar('SIGTERM'));
