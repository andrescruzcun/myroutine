import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { Horario, Rutina, Tarea } from '../tipos/modelos';

export type Rutas = {
  Bienvenida: undefined;
  Login: undefined;
  Registro: undefined;
  Principal: { screen?: 'Inicio' | 'Tareas' | 'Rutinas' | 'Horarios' | 'Perfil' } | undefined;
  DetalleTarea: { tarea: Tarea };
  /** tarea: editar · rutinaId: agregar a una rutina · fecha: crear puntual */
  FormularioTarea: { tarea?: Tarea; rutinaId?: number; fecha?: string };
  FormularioRutina: { rutina?: Rutina };
  FormularioHorario: { horario?: Horario };
};

export type Props<T extends keyof Rutas> = NativeStackScreenProps<Rutas, T>;
