import { z } from 'zod';
import { diaSemanaSchema, horaSchema } from './comunes.schema.js';

const MENSAJE_RANGO = 'La hora de fin debe ser posterior a la hora de inicio';

export const crearHorarioSchema = z
  .object({
    dia: diaSemanaSchema,
    horaInicio: horaSchema,
    horaFin: horaSchema,
    actividad: z.string().trim().min(1, 'La actividad es obligatoria').max(120),
  })
  .refine((h) => h.horaFin > h.horaInicio, { message: MENSAJE_RANGO, path: ['horaFin'] });

export const actualizarHorarioSchema = z
  .object({
    dia: diaSemanaSchema.optional(),
    horaInicio: horaSchema.optional(),
    horaFin: horaSchema.optional(),
    actividad: z.string().trim().min(1).max(120).optional(),
  })
  .refine((datos) => Object.keys(datos).length > 0, 'Debe enviarse al menos un campo');

export type CrearHorarioDto = z.infer<typeof crearHorarioSchema>;
export type ActualizarHorarioDto = z.infer<typeof actualizarHorarioSchema>;
export { MENSAJE_RANGO };
