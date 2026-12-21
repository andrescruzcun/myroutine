import type { Request, Response } from 'express';
import { rateLimit } from 'express-rate-limit';

const UN_MINUTO = 60 * 1000;

/** Crea un limitador por dirección IP que responde 429 con el formato de error de la API. */
function crearLimitador(opciones: { ventanaMs: number; maximo: number; soloFallidas?: boolean; mensaje: string }) {
  return rateLimit({
    windowMs: opciones.ventanaMs,
    limit: opciones.maximo,
    skipSuccessfulRequests: opciones.soloFallidas ?? false,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    // Con TRUST_PROXY=true la IP proviene de X-Forwarded-For; se acepta de forma deliberada (ver docs/07-despliegue.md).
    validate: { trustProxy: false },
    handler: (_req: Request, res: Response) => {
      res.status(429).json({ error: opciones.mensaje });
    },
  });
}

/** Límite general de la API para contener el abuso y proteger la cuota de la base de datos. */
export const limiteGeneral = crearLimitador({
  ventanaMs: UN_MINUTO,
  maximo: 300,
  mensaje: 'Demasiadas solicitudes. Intente de nuevo en unos minutos',
});

/** Intentos fallidos de inicio de sesión por IP; los inicios exitosos no se contabilizan. */
export const limiteInicioSesion = crearLimitador({
  ventanaMs: 15 * UN_MINUTO,
  maximo: 10,
  soloFallidas: true,
  mensaje: 'Demasiados intentos de inicio de sesión. Intente de nuevo en 15 minutos',
});

/** Registros de cuentas nuevas por IP. */
export const limiteRegistro = crearLimitador({
  ventanaMs: 60 * UN_MINUTO,
  maximo: 20,
  mensaje: 'Demasiados registros desde esta dirección. Intente de nuevo más tarde',
});
