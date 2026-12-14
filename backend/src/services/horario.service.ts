import type { Horario } from '../generated/prisma/client.js';
import { horarioRepository } from '../repositories/horario.repository.js';
import { MENSAJE_RANGO, type ActualizarHorarioDto, type CrearHorarioDto } from '../schemas/horario.schema.js';
import { HttpError } from '../utils/HttpError.js';

const ORDEN_DIAS = ['LUNES', 'MARTES', 'MIERCOLES', 'JUEVES', 'VIERNES', 'SABADO', 'DOMINGO'];

function aRespuesta(h: Horario) {
  return { id: h.id, dia: h.dia, horaInicio: h.horaInicio, horaFin: h.horaFin, actividad: h.actividad };
}

async function buscarOFallar(id: number, usuarioId: number) {
  const horario = await horarioRepository.buscarDelUsuario(id, usuarioId);
  if (!horario) throw HttpError.noEncontrado('Bloque de horario');
  return horario;
}

export const horarioService = {
  async listar(usuarioId: number) {
    const horarios = await horarioRepository.listar(usuarioId);
    return horarios
      .sort((a, b) => ORDEN_DIAS.indexOf(a.dia) - ORDEN_DIAS.indexOf(b.dia) || a.horaInicio.localeCompare(b.horaInicio))
      .map(aRespuesta);
  },

  async crear(usuarioId: number, datos: CrearHorarioDto) {
    return aRespuesta(await horarioRepository.crear({ ...datos, usuarioId }));
  },

  async actualizar(id: number, usuarioId: number, datos: ActualizarHorarioDto) {
    const actual = await buscarOFallar(id, usuarioId);
    const horaInicio = datos.horaInicio ?? actual.horaInicio;
    const horaFin = datos.horaFin ?? actual.horaFin;

    if (horaFin <= horaInicio) {
      throw HttpError.solicitudInvalida('Datos inválidos', [{ campo: 'horaFin', mensaje: MENSAJE_RANGO }]);
    }

    return aRespuesta(await horarioRepository.actualizar(id, datos));
  },

  async eliminar(id: number, usuarioId: number) {
    await buscarOFallar(id, usuarioId);
    await horarioRepository.eliminar(id);
  },
};
