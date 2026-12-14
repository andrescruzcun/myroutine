import { z } from 'zod';
import { diaSemanaSchema } from './comunes.schema.js';
import { plantillaTareaSchema } from './tarea.schema.js';

const diasSchema = z
  .array(diaSemanaSchema)
  .min(1, 'La rutina debe tener al menos un día')
  .transform((dias) => [...new Set(dias)]);

export const crearRutinaSchema = z.object({
  nombre: z.string().trim().min(1, 'El nombre es obligatorio').max(100),
  dias: diasSchema,
  tareas: z.array(plantillaTareaSchema).default([]),
});

export const actualizarRutinaSchema = z
  .object({
    nombre: z.string().trim().min(1).max(100).optional(),
    dias: diasSchema.optional(),
  })
  .refine((datos) => Object.keys(datos).length > 0, 'Debe enviarse al menos un campo');

export type CrearRutinaDto = z.infer<typeof crearRutinaSchema>;
export type ActualizarRutinaDto = z.infer<typeof actualizarRutinaSchema>;
