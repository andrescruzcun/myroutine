export class HttpError extends Error {
  constructor(
    public readonly estado: number,
    mensaje: string,
    public readonly detalles?: unknown,
  ) {
    super(mensaje);
    this.name = 'HttpError';
  }

  static solicitudInvalida(mensaje: string, detalles?: unknown) {
    return new HttpError(400, mensaje, detalles);
  }

  static noAutorizado(mensaje = 'Autenticación requerida') {
    return new HttpError(401, mensaje);
  }

  static noEncontrado(recurso: string) {
    return new HttpError(404, `${recurso} no encontrado`);
  }

  static conflicto(mensaje: string) {
    return new HttpError(409, mensaje);
  }
}
