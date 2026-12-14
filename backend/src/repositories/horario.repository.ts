import { prisma } from '../config/prisma.js';
import type { Prisma } from '../generated/prisma/client.js';

export const horarioRepository = {
  listar(usuarioId: number) {
    return prisma.horario.findMany({ where: { usuarioId }, orderBy: [{ dia: 'asc' }, { horaInicio: 'asc' }] });
  },

  buscarDelUsuario(id: number, usuarioId: number) {
    return prisma.horario.findFirst({ where: { id, usuarioId } });
  },

  crear(datos: Prisma.HorarioUncheckedCreateInput) {
    return prisma.horario.create({ data: datos });
  },

  actualizar(id: number, datos: Prisma.HorarioUncheckedUpdateInput) {
    return prisma.horario.update({ where: { id }, data: datos });
  },

  eliminar(id: number) {
    return prisma.horario.delete({ where: { id } });
  },
};
