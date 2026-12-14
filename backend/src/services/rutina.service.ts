import type { Rutina, Tarea } from '../generated/prisma/client.js';
import { rutinaRepository } from '../repositories/rutina.repository.js';
import { tareaRepository } from '../repositories/tarea.repository.js';
import type { ActualizarRutinaDto, CrearRutinaDto } from '../schemas/rutina.schema.js';
import type { PlantillaTareaDto } from '../schemas/tarea.schema.js';
import { HttpError } from '../utils/HttpError.js';

function aRespuesta(rutina: Rutina & { tareas: Tarea[] }) {
  return {
    id: rutina.id,
    nombre: rutina.nombre,
    dias: rutina.dias,
    tareas: rutina.tareas.map((t) => ({
      id: t.id,
      titulo: t.titulo,
      descripcion: t.descripcion,
      hora: t.hora,
      prioridad: t.prioridad,
    })),
  };
}

async function buscarOFallar(id: number, usuarioId: number) {
  const rutina = await rutinaRepository.buscarDelUsuario(id, usuarioId);
  if (!rutina) throw HttpError.noEncontrado('Rutina');
  return rutina;
}

export const rutinaService = {
  async listar(usuarioId: number) {
    const rutinas = await rutinaRepository.listar(usuarioId);
    return rutinas.map(aRespuesta);
  },

  async obtener(id: number, usuarioId: number) {
    return aRespuesta(await buscarOFallar(id, usuarioId));
  },

  async crear(usuarioId: number, datos: CrearRutinaDto) {
    const rutina = await rutinaRepository.crear({
      nombre: datos.nombre,
      dias: datos.dias,
      usuarioId,
      tareas: { create: datos.tareas.map((t) => ({ ...t, usuarioId })) },
    });
    return aRespuesta(rutina);
  },

  async actualizar(id: number, usuarioId: number, datos: ActualizarRutinaDto) {
    await buscarOFallar(id, usuarioId);
    return aRespuesta(await rutinaRepository.actualizar(id, datos));
  },

  async agregarTarea(id: number, usuarioId: number, datos: PlantillaTareaDto) {
    await buscarOFallar(id, usuarioId);
    await tareaRepository.crear({ ...datos, rutinaId: id, usuarioId });
    return aRespuesta(await buscarOFallar(id, usuarioId));
  },

  async eliminar(id: number, usuarioId: number) {
    await buscarOFallar(id, usuarioId);
    await rutinaRepository.eliminar(id);
  },
};
