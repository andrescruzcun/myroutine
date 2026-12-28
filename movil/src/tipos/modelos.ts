// Modelos según el contrato de docs/05-api.md

export type Prioridad = 'BAJA' | 'MEDIA' | 'ALTA';

export type DiaSemana = 'LUNES' | 'MARTES' | 'MIERCOLES' | 'JUEVES' | 'VIERNES' | 'SABADO' | 'DOMINGO';

export interface Usuario {
  id: number;
  nombre: string;
  correo: string;
  creadoEn?: string;
}

export interface Tarea {
  id: number;
  titulo: string;
  descripcion: string | null;
  fecha: string | null;
  hora: string | null;
  prioridad: Prioridad;
  completada: boolean;
  tipo: 'PUNTUAL' | 'RUTINA';
  rutina: { id: number; nombre: string } | null;
}

export interface DatosTarea {
  titulo: string;
  descripcion: string | null;
  hora: string | null;
  prioridad: Prioridad;
}

export interface Progreso {
  fecha: string;
  total: number;
  completadas: number;
  porcentaje: number;
}

export interface Rutina {
  id: number;
  nombre: string;
  dias: DiaSemana[];
  tareas: (DatosTarea & { id: number })[];
}

export interface DatosHorario {
  dia: DiaSemana;
  horaInicio: string;
  horaFin: string;
  actividad: string;
}

export interface Horario extends DatosHorario {
  id: number;
}
