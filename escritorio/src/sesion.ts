/** Sesión de la interfaz web vista desde el proceso principal. El token solo se guarda en memoria. */
export class Sesion {
  private recibido: string | null = null
  private activo: string | null = null

  /** Token de la sesión iniciada, o null si no hay sesión. */
  get token(): string | null {
    return this.activo
  }

  /** Guarda el token del inicio de sesión; no se usa hasta que la interfaz confirma el acceso. */
  recibirToken(token: string) {
    this.recibido = token
  }

  iniciar() {
    this.activo = this.recibido
  }

  cerrar() {
    this.recibido = null
    this.activo = null
  }
}
