import type { Tarea } from '../generated/prisma/client.js';
import { tareaRepository } from '../repositories/tarea.repository.js';
import type {
  ActualizarTareaDto,
  CambiarEstadoDto,
  CrearTareaDto,
  ListarTareasDto,
} from '../schemas/tarea.schema.js';
import { aFecha, aTextoFecha, diaSemana, fechaActual } from '../utils/fechas.js';
import { HttpError } from '../utils/HttpError.js';

type RutinaResumen = { id: number; nombre: string } | null;

/** Representación pública de una tarea. Las tareas de rutina se devuelven en el contexto de una fecha. */
function aRespuesta(tarea: Tarea, contexto: { fecha?: string; completada?: boolean; rutina?: RutinaResumen } = {}) {
  return {
    id: tarea.id,
    titulo: tarea.titulo,
    descripcion: tarea.descripcion,
    fecha: contexto.fecha ?? (tarea.fecha ? aTextoFecha(tarea.fecha) : null),
    hora: tarea.hora,
    prioridad: tarea.prioridad,
    completada: contexto.completada ?? tarea.completada,
    tipo: tarea.rutinaId ? ('RUTINA' as const) : ('PUNTUAL' as const),
    rutina: contexto.rutina ?? null,
  };
}

const ordenPorHora = (a: { hora: string | null }, b: { hora: string | null }) =>
  (a.hora ?? '99:99').localeCompare(b.hora ?? '99:99');

async function buscarOFallar(id: number, usuarioId: number) {
  const tarea = await tareaRepository.buscarDelUsuario(id, usuarioId);
  if (!tarea) throw HttpError.noEncontrado('Tarea');
  return tarea;
}

export const tareaService = {
  /**
   * Con fecha: tareas puntuales de esa fecha más las tareas de rutina que se repiten ese día,
   * cada una con su estado de cumplimiento en la fecha. Sin fecha: todas las tareas puntuales.
   */
  async listar(usuarioId: number, filtros: ListarTareasDto) {
    const completada = filtros.estado ? filtros.estado === 'completada' : undefined;

    if (!filtros.fecha) {
      const puntuales = await tareaRepository.listarPuntuales(usuarioId, { completada });
      return puntuales.map((t) => aRespuesta(t));
    }

    const fecha = aFecha(filtros.fecha);
    const [puntuales, deRutina] = await Promise.all([
      tareaRepository.listarPuntuales(usuarioId, { fecha }),
      tareaRepository.listarDeRutinasPorDia(usuarioId, diaSemana(filtros.fecha), fecha),
    ]);

    const tareas = [
      ...puntuales.map((t) => aRespuesta(t)),
      ...deRutina.map((t) =>
        aRespuesta(t, {
          fecha: filtros.fecha,
          completada: t.cumplimientos.length > 0,
          rutina: t.rutina && { id: t.rutina.id, nombre: t.rutina.nombre },
        }),
      ),
    ].sort(ordenPorHora);

    return completada === undefined ? tareas : tareas.filter((t) => t.completada === completada);
  },

  /** Total de tareas de la fecha, completadas y porcentaje de avance redondeado al entero. */
  async progreso(usuarioId: number, fechaSolicitada?: string) {
    const fecha = fechaSolicitada ?? fechaActual();
    const tareas = await this.listar(usuarioId, { fecha });
    const total = tareas.length;
    const completadas = tareas.filter((t) => t.completada).length;
    const porcentaje = total === 0 ? 0 : Math.round((completadas / total) * 100);
    return { fecha, total, completadas, porcentaje };
  },

  async obtener(id: number, usuarioId: number) {
    const tarea = await buscarOFallar(id, usuarioId);
    return aRespuesta(tarea, { rutina: tarea.rutina && { id: tarea.rutina.id, nombre: tarea.rutina.nombre } });
  },

  async crear(usuarioId: number, datos: CrearTareaDto) {
    const tarea = await tareaRepository.crear({ ...datos, fecha: aFecha(datos.fecha), usuarioId });
    return aRespuesta(tarea);
  },

  async actualizar(id: number, usuarioId: number, datos: ActualizarTareaDto) {
    const tarea = await buscarOFallar(id, usuarioId);

    if (tarea.rutinaId && datos.fecha) {
      throw HttpError.solicitudInvalida('Las tareas de rutina no tienen fecha; se repiten en los días de la rutina');
    }

    const actualizada = await tareaRepository.actualizar(id, {
      ...datos,
      fecha: datos.fecha ? aFecha(datos.fecha) : undefined,
    });
    return aRespuesta(actualizada, {
      rutina: actualizada.rutina && { id: actualizada.rutina.id, nombre: actualizada.rutina.nombre },
    });
  },

  /**
   * Marca una tarea como completada o pendiente.
   * En tareas de rutina el estado se registra por fecha (por defecto, la fecha actual).
   */
  async cambiarEstado(id: number, usuarioId: number, datos: CambiarEstadoDto) {
    const tarea = await buscarOFallar(id, usuarioId);

    if (!tarea.rutina) {
      return aRespuesta(await tareaRepository.actualizar(id, { completada: datos.completada }));
    }

    const fechaTexto = datos.fecha ?? fechaActual();
    if (!tarea.rutina.dias.includes(diaSemana(fechaTexto))) {
      throw HttpError.solicitudInvalida(`La rutina "${tarea.rutina.nombre}" no se repite el ${fechaTexto}`);
    }

    const fecha = aFecha(fechaTexto);
    if (datos.completada) {
      await tareaRepository.registrarCumplimiento(id, fecha);
    } else {
      await tareaRepository.eliminarCumplimiento(id, fecha);
    }

    return aRespuesta(tarea, {
      fecha: fechaTexto,
      completada: datos.completada,
      rutina: { id: tarea.rutina.id, nombre: tarea.rutina.nombre },
    });
  },

  async eliminar(id: number, usuarioId: number) {
    await buscarOFallar(id, usuarioId);
    await tareaRepository.eliminar(id);
  },
};
