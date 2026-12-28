// Mismas reglas que los esquemas del backend, para avisar antes de enviar.
// El backend sigue siendo quien valida de forma definitiva.

export const correoValido = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

export const horaValida = (v: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(v);

export function fechaValida(v: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const f = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(f.getTime()) && f.toISOString().startsWith(v);
}
