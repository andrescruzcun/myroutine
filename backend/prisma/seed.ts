// Datos de demostración: un usuario con tareas, una rutina y bloques de horario.
import bcrypt from 'bcryptjs';
import { prisma } from '../src/config/prisma.js';
import { fechaActual, aFecha } from '../src/utils/fechas.js';

const CORREO_DEMO = 'demo@myroutine.com';
const CONTRASENA_DEMO = 'MyRoutine2026';

async function main() {
  await prisma.usuario.deleteMany({ where: { correo: CORREO_DEMO } });

  const hoy = aFecha(fechaActual());
  const manana = new Date(hoy.getTime() + 24 * 60 * 60 * 1000);

  const usuario = await prisma.usuario.create({
    data: {
      nombre: 'Usuario Demo',
      correo: CORREO_DEMO,
      contrasena: await bcrypt.hash(CONTRASENA_DEMO, 10),
      tareas: {
        create: [
          { titulo: 'Entregar taller de Arquitectura', fecha: hoy, hora: '18:00', prioridad: 'ALTA' },
          { titulo: 'Comprar víveres', descripcion: 'Frutas, verduras y café', fecha: hoy, prioridad: 'MEDIA', completada: true },
          { titulo: 'Leer capítulo 4 de patrones', fecha: manana, hora: '20:00', prioridad: 'BAJA' },
        ],
      },
      horarios: {
        create: [
          { dia: 'LUNES', horaInicio: '07:00', horaFin: '09:00', actividad: 'Clase de Arquitectura de Software' },
          { dia: 'MIERCOLES', horaInicio: '07:00', horaFin: '09:00', actividad: 'Clase de Arquitectura de Software' },
          { dia: 'VIERNES', horaInicio: '14:00', horaFin: '16:00', actividad: 'Trabajo en el proyecto' },
        ],
      },
    },
  });

  await prisma.rutina.create({
    data: {
      nombre: 'Rutina de la mañana',
      dias: ['LUNES', 'MARTES', 'MIERCOLES', 'JUEVES', 'VIERNES'],
      usuarioId: usuario.id,
      tareas: {
        create: [
          { titulo: 'Hacer ejercicio', hora: '06:00', prioridad: 'MEDIA', usuarioId: usuario.id },
          { titulo: 'Revisar agenda del día', hora: '06:45', prioridad: 'ALTA', usuarioId: usuario.id },
        ],
      },
    },
  });

  console.log(`Datos de demostración creados. Usuario: ${CORREO_DEMO} / ${CONTRASENA_DEMO}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
