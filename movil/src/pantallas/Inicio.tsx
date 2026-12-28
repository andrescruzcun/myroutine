import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Text, View } from 'react-native';
import { horariosApi, tareasApi } from '../api/servicios';
import { useAuth } from '../auth/AuthContext';
import { TarjetaTarea } from '../componentes/TarjetaTarea';
import { Aviso, Boton, Cargando, Pantalla, s, Tarjeta } from '../componentes/ui';
import { useRecurso } from '../hooks/useRecurso';
import type { Rutas } from '../navegacion/tipos';
import { sincronizarRecordatorios } from '../notificaciones/recordatorios';
import { color } from '../tema/tema';
import { diaDe, fechaLegible, hoy } from '../utils/fechas';

export function Inicio() {
  const { usuario } = useAuth();
  const navegacion = useNavigation<NativeStackNavigationProp<Rutas>>();
  const fecha = hoy();

  const { datos, error, cargando, recargar } = useRecurso(`inicio-${fecha}`, async () => {
    const [progreso, tareas, horarios] = await Promise.all([
      tareasApi.progreso(fecha),
      tareasApi.listar(fecha, 'pendiente'),
      horariosApi.listar(),
    ]);
    void sincronizarRecordatorios();
    return { progreso, tareas, horarios: horarios.filter((h) => h.dia === diaDe(fecha)) };
  });

  return (
    <Pantalla refrescando={cargando && !!datos} alRefrescar={recargar}>
      <View>
        <Text style={s.titulo}>Hola, {usuario?.nombre.split(' ')[0]} 👋</Text>
        <Text style={{ color: color.textoSuave }}>{fechaLegible(fecha)}</Text>
      </View>
      {error && <Aviso mensaje={error} alReintentar={recargar} />}
      {!datos && cargando && <Cargando />}
      {datos && (
        <>
          <Tarjeta onPress={() => navegacion.navigate('Principal', { screen: 'Tareas' })}>
            <Text style={s.subtitulo}>Progreso de hoy: {datos.progreso.porcentaje} %</Text>
            <View style={{ height: 10, borderRadius: 5, backgroundColor: color.primarioSuave, overflow: 'hidden' }}>
              <View style={{ height: 10, width: `${datos.progreso.porcentaje}%`, backgroundColor: color.primario }} />
            </View>
            <Text style={{ color: color.textoSuave }}>
              {datos.progreso.completadas} de {datos.progreso.total} tareas completadas
            </Text>
          </Tarjeta>

          <Text style={s.subtitulo}>Pendientes</Text>
          {datos.tareas.length === 0 && <Text style={{ color: color.textoSuave }}>No tienes tareas pendientes hoy.</Text>}
          {datos.tareas.slice(0, 3).map((t) => (
            <TarjetaTarea key={t.id} tarea={t} onPress={() => navegacion.navigate('DetalleTarea', { tarea: t })} />
          ))}

          <Tarjeta onPress={() => navegacion.navigate('Principal', { screen: 'Horarios' })}>
            <View style={s.fila}>
              <Ionicons name="calendar" size={20} color={color.primario} />
              <Text style={s.subtitulo}>Horario de hoy</Text>
            </View>
            {datos.horarios.length === 0 && <Text style={{ color: color.textoSuave }}>Sin bloques para hoy.</Text>}
            {datos.horarios.map((h) => (
              <Text key={h.id} style={{ color: color.texto }}>{h.horaInicio}–{h.horaFin}  {h.actividad}</Text>
            ))}
          </Tarjeta>
        </>
      )}
      <Boton titulo="Nueva tarea" icono="add" onPress={() => navegacion.navigate('FormularioTarea', { fecha })} />
      <Boton titulo="Ver rutinas" icono="repeat" variante="secundario"
        onPress={() => navegacion.navigate('Principal', { screen: 'Rutinas' })} />
    </Pantalla>
  );
}
