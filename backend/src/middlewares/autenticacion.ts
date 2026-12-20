import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { HttpError } from '../utils/HttpError.js';

/** Verifica el token JWT del encabezado Authorization y expone el id del usuario en la petición. */
export function autenticar(req: Request, _res: Response, next: NextFunction) {
  const encabezado = req.headers.authorization;

  if (!encabezado?.startsWith('Bearer ')) {
    return next(HttpError.noAutorizado());
  }

  try {
    const carga = jwt.verify(encabezado.slice(7), env.JWT_SECRET, { algorithms: ['HS256'] });
    const id = typeof carga === 'object' ? Number(carga.sub) : NaN;
    if (!Number.isInteger(id)) throw new Error('Token sin sujeto');
    req.usuarioId = id;
    next();
  } catch {
    next(HttpError.noAutorizado('Token inválido o expirado'));
  }
}

/** Devuelve el id del usuario autenticado. Solo debe usarse en rutas protegidas. */
export function usuarioActual(req: Request): number {
  if (req.usuarioId === undefined) throw HttpError.noAutorizado();
  return req.usuarioId;
}
