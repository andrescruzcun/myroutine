import bcrypt from 'bcryptjs';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../config/env.js';
import { usuarioRepository } from '../repositories/usuario.repository.js';
import type { LoginDto, RegistroDto } from '../schemas/auth.schema.js';
import { HttpError } from '../utils/HttpError.js';

const RONDAS_BCRYPT = 10;

function emitirToken(usuarioId: number) {
  return jwt.sign({}, env.JWT_SECRET, {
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
    const valida = usuario !== null && (await bcrypt.compare(datos.contrasena, usuario.contrasena));

    if (!usuario || !valida) {
      throw HttpError.noAutorizado('Correo o contraseña incorrectos');
    }

    return {
      token: emitirToken(usuario.id),
      usuario: { id: usuario.id, nombre: usuario.nombre, correo: usuario.correo },
    };
  },
};
