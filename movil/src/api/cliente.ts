import { API_URL, TIEMPO_MAXIMO_MS } from '../config/env';

export class ErrorApi extends Error {
  estado: number; // 0 = sin respuesta del servidor

  constructor(estado: number, mensaje: string) {
    super(mensaje);
    this.name = 'ErrorApi';
    this.estado = estado;
  }
}

let token: string | null = null;
let alExpirar: () => void = () => {};

export function establecerToken(nuevo: string | null) {
  token = nuevo;
}

export function alExpirarSesion(manejador: () => void) {
  alExpirar = manejador;
}

interface Opciones {
  metodo?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  cuerpo?: unknown;
}

/** Todas las peticiones pasan por aquí: encabezados, token, tiempo límite y errores. */
export async function solicitar<T>(ruta: string, { metodo = 'GET', cuerpo }: Opciones = {}): Promise<T> {
  const tokenEnviado = token;
  const control = new AbortController();
  const temporizador = setTimeout(() => control.abort(), TIEMPO_MAXIMO_MS);

  let respuesta: Response;
  let texto: string;
  try {
    respuesta = await fetch(`${API_URL}${ruta}`, {
      method: metodo,
      headers: {
        Accept: 'application/json',
        ...(cuerpo !== undefined && { 'Content-Type': 'application/json' }),
        ...(tokenEnviado && { Authorization: `Bearer ${tokenEnviado}` }),
      },
      body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
      signal: control.signal,
    });
    texto = await respuesta.text();
  } catch {
    throw new ErrorApi(
      0,
      control.signal.aborted
        ? 'El servidor tardó demasiado en responder. Inténtalo de nuevo.'
        : 'No hay conexión con el servidor. Revisa tu internet.',
    );
  } finally {
    clearTimeout(temporizador);
  }

  let datos: any;
  try {
    datos = texto ? JSON.parse(texto) : undefined;
  } catch {
    throw new ErrorApi(respuesta.status, 'El servidor devolvió una respuesta no válida.');
  }

  if (!respuesta.ok) {
    // Solo expira la sesión si la petición llevaba el token vigente.
    if (respuesta.status === 401 && tokenEnviado && tokenEnviado === token) alExpirar();
    const detalle = datos?.detalles?.map((d: { mensaje: string }) => d.mensaje).join('\n');
    throw new ErrorApi(respuesta.status, detalle || datos?.error || `Error del servidor (${respuesta.status}).`);
  }

  return datos as T;
}
