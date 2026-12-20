import type { NextFunction, Request, Response } from 'express';
import { HttpError } from '../utils/HttpError.js';

export function rutaNoEncontrada(req: Request, _res: Response, next: NextFunction) {
  next(new HttpError(404, `Ruta ${req.method} ${req.originalUrl} no encontrada`));
}

/** Traduce cualquier error a una respuesta JSON con el formato { error, detalles? }. */
export function manejarErrores(error: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (error instanceof HttpError) {
    return res.status(error.estado).json({
      error: error.message,
      ...(error.detalles !== undefined && { detalles: error.detalles }),
    });
  }

  if (error instanceof SyntaxError && 'body' in error) {
    return res.status(400).json({ error: 'El cuerpo de la petición no es un JSON válido' });
  }

  // Errores del analizador de cuerpo (por ejemplo, 413 si supera el tamaño máximo)
  const estado = (error as { status?: unknown })?.status;
  if (typeof estado === 'number' && estado >= 400 && estado < 500) {
    return res.status(estado).json({ error: estado === 413 ? 'El cuerpo de la petición supera el tamaño permitido' : 'Petición inválida' });
  }

  console.error(error);
  res.status(500).json({ error: 'Error interno del servidor' });
}
