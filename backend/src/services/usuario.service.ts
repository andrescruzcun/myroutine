import { usuarioRepository } from '../repositories/usuario.repository.js';
import { HttpError } from '../utils/HttpError.js';

export const usuarioService = {
  async obtenerPerfil(usuarioId: number) {
    const usuario = await usuarioRepository.buscarPorId(usuarioId);
    if (!usuario) throw HttpError.noEncontrado('Usuario');
    return usuario;
  },
};
