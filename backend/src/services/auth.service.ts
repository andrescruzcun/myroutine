import bcrypt from 'bcryptjs';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../config/env.js';
import { usuarioRepository } from '../repositories/usuario.repository.js';
import type { LoginDto, RegistroDto } from '../schemas/auth.schema.js';
import { HttpError } from '../utils/HttpError.js';

const RONDAS_BCRYPT = 10;

// Hash de referencia para comparar cuando el correo no existe, de modo que el tiempo de
// respuesta no revele qué correos están registrados.
const HASH_REFERENCIA = bcrypt.hashSync('contrasena-de-referencia', RONDAS_BCRYPT);

function emitirToken(usuarioId: number) {
  return jwt.sign({}, env.JWT_SECRET, {
    algorithm: 'HS256',
    subject: String(usuarioId),
    expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'],
  });
}

export const authService = {
  async registrar(datos: RegistroDto) {
    if (await usuarioRepository.buscarPorCorreo(datos.correo)) {
      throw HttpError.conflicto('El correo ya está registrado');
    }

    const contrasena = await bcrypt.hash(datos.contrasena, RONDAS_BCRYPT);
    return usuarioRepository.crear({ ...datos, contrasena });
  },

  async iniciarSesion(datos: LoginDto) {
    const usuario = await usuarioRepository.buscarPorCorreo(datos.correo);
    const valida = await bcrypt.compare(datos.contrasena, usuario?.contrasena ?? HASH_REFERENCIA);

    if (!usuario || !valida) {
      throw HttpError.noAutorizado('Correo o contraseña incorrectos');
    }

    return {
      token: emitirToken(usuario.id),
      usuario: { id: usuario.id, nombre: usuario.nombre, correo: usuario.correo },
    };
  },
};
