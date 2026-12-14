import { prisma } from '../config/prisma.js';
import type { DiaSemana, Prisma } from '../generated/prisma/client.js';

const incluirRutina = { rutina: { select: { id: true, nombre: true, dias: true } } } as const;

export const tareaRepository = {
  /** Tareas puntuales del usuario, con filtros opcionales de fecha y estado. */
  listarPuntuales(usuarioId: number, filtros: { fecha?: Date; completada?: boolean }) {
    return prisma.tarea.findMany({
      where: { usuarioId, rutinaId: null, fecha: filtros.fecha, completada: filtros.completada },
      orderBy: [{ fecha: 'asc' }, { hora: 'asc' }, { id: 'asc' }],
    });
  },

  /** Tareas de las rutinas del usuario que se repiten el día indicado, con su cumplimiento en la fecha. */
  listarDeRutinasPorDia(usuarioId: number, dia: DiaSemana, fecha: Date) {
    return prisma.tarea.findMany({
      where: { usuarioId, rutina: { dias: { has: dia } } },
      include: { ...incluirRutina, cumplimientos: { where: { fecha } } },
      orderBy: [{ hora: 'asc' }, { id: 'asc' }],
    });
  },

  buscarDelUsuario(id: number, usuarioId: number) {
    return prisma.tarea.findFirst({ where: { id, usuarioId }, include: incluirRutina });
  },

  crear(datos: Prisma.TareaUncheckedCreateInput) {
    return prisma.tarea.create({ data: datos });
  },

  actualizar(id: number, datos: Prisma.TareaUncheckedUpdateInput) {
    return prisma.tarea.update({ where: { id }, data: datos, include: incluirRutina });
  },

  eliminar(id: number) {
    return prisma.tarea.delete({ where: { id } });
  },

  registrarCumplimiento(tareaId: number, fecha: Date) {
    return prisma.cumplimiento.upsert({
      where: { tareaId_fecha: { tareaId, fecha } },
      create: { tareaId, fecha },
      update: {},
    });
  },

  eliminarCumplimiento(tareaId: number, fecha: Date) {
    return prisma.cumplimiento.deleteMany({ where: { tareaId, fecha } });
  },
};
