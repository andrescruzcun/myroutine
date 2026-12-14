import { prisma } from '../config/prisma.js';

export const saludService = {
  /** Confirma que el proceso de la API responde, sin consultar la base de datos. */
  vivo() {
    return { estado: 'ok', servicio: 'myroutine-api', fecha: new Date().toISOString() };
  },

  /** Comprueba que la API responde y que la base de datos acepta consultas. */
  async verificar() {
    let baseDatos: 'conectada' | 'sin conexión' = 'conectada';
    try {
      await prisma.$queryRaw`SELECT 1`;
    } catch {
      baseDatos = 'sin conexión';
    }
    return {
      estado: baseDatos === 'conectada' ? 'ok' : 'degradado',
      servicio: 'myroutine-api',
      baseDatos,
      fecha: new Date().toISOString(),
    };
  },
};
