import { z } from 'zod';
import { fechaSchema, horaSchema, prioridadSchema } from './comunes.schema.js';

const camposTarea = {
  titulo: z.string().trim().min(1, 'El título es obligatorio').max(120),
  descripcion: z.string().trim().max(500).nullish(),
  hora: horaSchema.nullish(),
  prioridad: prioridadSchema.optional(),
};

export const crearTareaSchema = z.object({
  ...camposTarea,
  fecha: fechaSchema,
});

export const actualizarTareaSchema = z
  .object({
    titulo: camposTarea.titulo.optional(),
    descripcion: camposTarea.descripcion,
    hora: camposTarea.hora,
    prioridad: camposTarea.prioridad,
    fecha: fechaSchema.optional(),
  })
  .refine((datos) => Object.keys(datos).length > 0, 'Debe enviarse al menos un campo');

export const plantillaTareaSchema = z.object(camposTarea);

export const cambiarEstadoSchema = z.object({
  completada: z.boolean({ error: 'El campo completada debe ser true o false' }),
  fecha: fechaSchema.optional(),
});

export const listarTareasSchema = z.object({
  fecha: fechaSchema.optional(),
  estado: z.enum(['pendiente', 'completada']).optional(),
});

export const progresoSchema = z.object({
  fecha: fechaSchema.optional(),
});

export type CrearTareaDto = z.infer<typeof crearTareaSchema>;
export type ActualizarTareaDto = z.infer<typeof actualizarTareaSchema>;
export type PlantillaTareaDto = z.infer<typeof plantillaTareaSchema>;
export type CambiarEstadoDto = z.infer<typeof cambiarEstadoSchema>;
export type ListarTareasDto = z.infer<typeof listarTareasSchema>;
