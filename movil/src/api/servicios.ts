import type { DatosHorario, DatosTarea, DiaSemana, Horario, Progreso, Rutina, Tarea, Usuario } from '../tipos/modelos';
import { solicitar } from './cliente';

export const authApi = {
  login: (correo: string, contrasena: string) =>
    solicitar<{ token: string; usuario: Usuario }>('/auth/login', { metodo: 'POST', cuerpo: { correo, contrasena } }),
  registro: (nombre: string, correo: string, contrasena: string) =>
    solicitar<Usuario>('/auth/registro', { metodo: 'POST', cuerpo: { nombre, correo, contrasena } }),
  perfil: () => solicitar<Usuario>('/usuarios/me'),
};

export const tareasApi = {
  /** Sin fecha devuelve solo las tareas puntuales. */
  listar: (fecha?: string, estado?: 'pendiente' | 'completada') => {
    const consulta = [fecha && `fecha=${fecha}`, estado && `estado=${estado}`].filter(Boolean).join('&');
    return solicitar<Tarea[]>(`/tareas${consulta ? `?${consulta}` : ''}`);
  },
  progreso: (fecha: string) => solicitar<Progreso>(`/tareas/progreso?fecha=${fecha}`),
  obtener: (id: number) => solicitar<Tarea>(`/tareas/${id}`),
  crear: (datos: DatosTarea & { fecha: string }) => solicitar<Tarea>('/tareas', { metodo: 'POST', cuerpo: datos }),
  editar: (id: number, datos: DatosTarea & { fecha?: string }) =>
    solicitar<Tarea>(`/tareas/${id}`, { metodo: 'PUT', cuerpo: datos }),
  cambiarEstado: (id: number, completada: boolean, fecha?: string) =>
    solicitar<Tarea>(`/tareas/${id}/estado`, { metodo: 'PATCH', cuerpo: { completada, ...(fecha && { fecha }) } }),
  eliminar: (id: number) => solicitar<void>(`/tareas/${id}`, { metodo: 'DELETE' }),
};

export const rutinasApi = {
  listar: () => solicitar<Rutina[]>('/rutinas'),
  crear: (nombre: string, dias: DiaSemana[]) => solicitar<Rutina>('/rutinas', { metodo: 'POST', cuerpo: { nombre, dias } }),
  editar: (id: number, nombre: string, dias: DiaSemana[]) =>
    solicitar<Rutina>(`/rutinas/${id}`, { metodo: 'PUT', cuerpo: { nombre, dias } }),
  agregarTarea: (id: number, datos: DatosTarea) =>
    solicitar<Rutina>(`/rutinas/${id}/tareas`, { metodo: 'POST', cuerpo: datos }),
  eliminar: (id: number) => solicitar<void>(`/rutinas/${id}`, { metodo: 'DELETE' }),
};

export const horariosApi = {
  listar: () => solicitar<Horario[]>('/horarios'),
  crear: (datos: DatosHorario) => solicitar<Horario>('/horarios', { metodo: 'POST', cuerpo: datos }),
  editar: (id: number, datos: DatosHorario) => solicitar<Horario>(`/horarios/${id}`, { metodo: 'PUT', cuerpo: datos }),
  eliminar: (id: number) => solicitar<void>(`/horarios/${id}`, { metodo: 'DELETE' }),
};
