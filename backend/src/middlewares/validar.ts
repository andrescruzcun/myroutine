import type { NextFunction, Request, Response } from 'express';
import type { ZodType } from 'zod';
import { HttpError } from '../utils/HttpError.js';

type Origen = 'body' | 'query' | 'params';

/**
 * Valida y normaliza una parte de la petición con un esquema de Zod.
 * El resultado validado queda disponible en res.locals[origen].
 */
export function validar(esquema: ZodType, origen: Origen = 'body') {
  return (req: Request, res: Response, next: NextFunction) => {
    const resultado = esquema.safeParse(req[origen] ?? {});

    if (!resultado.success) {
      const detalles = resultado.error.issues.map((i) => ({
        campo: i.path.join('.') || origen,
        mensaje: i.message,
      }));
      return next(HttpError.solicitudInvalida('Datos inválidos', detalles));
    }

    res.locals[origen] = resultado.data;
    next();
  };
}
