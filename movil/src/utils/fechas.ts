import type { DiaSemana } from '../tipos/modelos';

export const DIAS: DiaSemana[] = ['LUNES', 'MARTES', 'MIERCOLES', 'JUEVES', 'VIERNES', 'SABADO', 'DOMINGO'];

export const NOMBRE_DIA: Record<DiaSemana, string> = {
  LUNES: 'Lunes', MARTES: 'Martes', MIERCOLES: 'Miércoles', JUEVES: 'Jueves',
  VIERNES: 'Viernes', SABADO: 'Sábado', DOMINGO: 'Domingo',
};

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

const dos = (n: number) => String(n).padStart(2, '0');

/** AAAA-MM-DD en la hora local del dispositivo (toISOString usaría UTC). */
export const aTexto = (f: Date) => `${f.getFullYear()}-${dos(f.getMonth() + 1)}-${dos(f.getDate())}`;

export function aDate(fecha: string, hora = '12:00'): Date {
  const [a, m, d] = fecha.split('-').map(Number);
  const [h, min] = hora.split(':').map(Number);
  return new Date(a, m - 1, d, h, min);
}

export const hoy = () => aTexto(new Date());

export function sumarDias(fecha: string, dias: number): string {
  const f = aDate(fecha);
  f.setDate(f.getDate() + dias);
  return aTexto(f);
}

export const diaDe = (fecha: string): DiaSemana => DIAS[(aDate(fecha).getDay() + 6) % 7];

export function fechaLegible(fecha: string): string {
  const f = aDate(fecha);
  return `${NOMBRE_DIA[diaDe(fecha)]} ${f.getDate()} de ${MESES[f.getMonth()]}`;
}
