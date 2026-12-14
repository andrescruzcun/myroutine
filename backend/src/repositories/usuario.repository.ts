import { prisma } from '../config/prisma.js';

const camposPublicos = { id: true, nombre: true, correo: true, creadoEn: true } as const;

export const usuarioRepository = {
  buscarPorCorreo(correo: string) {
    return prisma.usuario.findUnique({ where: { correo } });
  },

  buscarPorId(id: number) {
    return prisma.usuario.findUnique({ where: { id }, select: camposPublicos });
  },

  crear(datos: { nombre: string; correo: string; contrasena: string }) {
    return prisma.usuario.create({ data: datos, select: camposPublicos });
  },
};
