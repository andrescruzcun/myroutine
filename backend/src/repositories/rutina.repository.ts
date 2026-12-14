import { prisma } from '../config/prisma.js';
import type { Prisma } from '../generated/prisma/client.js';

const incluirTareas = {
  tareas: { orderBy: [{ hora: 'asc' as const }, { id: 'asc' as const }] },
};

export const rutinaRepository = {
  listar(usuarioId: number) {
    return prisma.rutina.findMany({ where: { usuarioId }, include: incluirTareas, orderBy: { id: 'asc' } });
  },

  buscarDelUsuario(id: number, usuarioId: number) {
    return prisma.rutina.findFirst({ where: { id, usuarioId }, include: incluirTareas });
  },

  crear(datos: Prisma.RutinaUncheckedCreateInput) {
    return prisma.rutina.create({ data: datos, include: incluirTareas });
  },

  actualizar(id: number, datos: Prisma.RutinaUncheckedUpdateInput) {
    return prisma.rutina.update({ where: { id }, data: datos, include: incluirTareas });
  },

  eliminar(id: number) {
    return prisma.rutina.delete({ where: { id } });
  },
};
