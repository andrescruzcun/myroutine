import type { DiaSemana } from '../generated/prisma/client.js';
import { env } from '../config/env.js';

const DIAS: DiaSemana[] = ['DOMINGO', 'LUNES', 'MARTES', 'MIERCOLES', 'JUEVES', 'VIERNES', 'SABADO'];

/** Convierte una fecha AAAA-MM-DD en un Date a medianoche UTC, como la almacena PostgreSQL (tipo DATE). */
export function aFecha(valor: string): Date {
  return new Date(`${valor}T00:00:00.000Z`);
}

/** Convierte un Date de tipo DATE en el texto AAAA-MM-DD. */
export function aTextoFecha(fecha: Date): string {
  return fecha.toISOString().slice(0, 10);
}

/** Fecha actual (AAAA-MM-DD) en la zona horaria configurada. */
export function fechaActual(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: env.ZONA_HORARIA }).format(new Date());
}

/** Día de la semana de una fecha AAAA-MM-DD. */
export function diaSemana(valor: string): DiaSemana {
  return DIAS[aFecha(valor).getUTCDay()];
}
