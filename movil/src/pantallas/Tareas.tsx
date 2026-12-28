import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { rutinasApi, tareasApi } from '../api/servicios';
import { TarjetaTarea } from '../componentes/TarjetaTarea';
import { Aviso, Boton, Campo, Cargando, Chips, confirmarEliminacion, Pantalla, s, Tarjeta, Vacio } from '../componentes/ui';
import { useRecurso } from '../hooks/useRecurso';
import type { Props, Rutas } from '../navegacion/tipos';
import { sincronizarRecordatorios } from '../notificaciones/recordatorios';
import { color, colorPrioridad } from '../tema/tema';
import type { Prioridad, Tarea } from '../tipos/modelos';
import { fechaLegible, hoy, sumarDias } from '../utils/fechas';
import { fechaValida, horaValida } from '../utils/validacion';

const mensajeDe = (e: unknown) => (e instanceof Error ? e.message : 'Ocurrió un error.');

/** El estado de una tarea de rutina se registra por fecha; el de una puntual, en la tarea. */
const alternar = (t: Tarea) =>
  tareasApi.cambiarEstado(t.id, !t.completada, t.tipo === 'RUTINA' ? t.fecha ?? hoy() : undefined);

export function Tareas() {
  const navegacion = useNavigation<NativeStackNavigationProp<Rutas>>();
  const [vista, setVista] = useState<'dia' | 'puntuales'>('dia');
  const [fecha, setFecha] = useState(hoy());
  const [estado, setEstado] = useState<'todas' | 'pendiente' | 'completada'>('todas');
  const filtroFecha = vista === 'dia' ? fecha : undefined;

  const { datos, error, cargando, recargar } = useRecurso(`tareas-${filtroFecha}-${estado}`, () =>
    tareasApi.listar(filtroFecha, estado === 'todas' ? undefined : estado),
  );

  async function cambiar(t: Tarea) {
    try {
      await alternar(t);
      await recargar();
      void sincronizarRecordatorios();
    } catch (e) {
      Alert.alert('No se pudo actualizar', mensajeDe(e));
    }
  }

  return (
    <Pantalla refrescando={cargando && !!datos} alRefrescar={recargar}>
      <Chips
        opciones={[{ valor: 'dia', texto: 'Por día' }, { valor: 'puntuales', texto: 'Todas las puntuales' }]}
        activas={[vista]} alPulsar={setVista}
      />
      {vista === 'dia' && (
        <Tarjeta>
          <Text style={[s.subtitulo, { textAlign: 'center' }]}>{fechaLegible(fecha)}</Text>
          <Chips
            opciones={[{ valor: 'antes', texto: '‹ Anterior' }, { valor: 'hoy', texto: 'Hoy' }, { valor: 'despues', texto: 'Siguiente ›' }]}
            activas={[]}
            alPulsar={(v) => setFecha(v === 'hoy' ? hoy() : sumarDias(fecha, v === 'antes' ? -1 : 1))}
          />
        </Tarjeta>
      )}
      <Chips
        opciones={[{ valor: 'todas', texto: 'Todas' }, { valor: 'pendiente', texto: 'Pendientes' }, { valor: 'completada', texto: 'Completadas' }]}
        activas={[estado]} alPulsar={setEstado}
      />
      <Boton titulo="Nueva tarea" icono="add" onPress={() => navegacion.navigate('FormularioTarea', { fecha })} />
      {error && <Aviso mensaje={error} alReintentar={recargar} />}
      {!datos && cargando && <Cargando />}
      {datos?.length === 0 && <Vacio icono="checkbox-outline" texto="No hay tareas con este filtro." />}
      {datos?.map((t) => (
        <TarjetaTarea key={t.id} tarea={t} alAlternar={() => void cambiar(t)}
          onPress={() => navegacion.navigate('DetalleTarea', { tarea: t })} />
      ))}
    </Pantalla>
  );
}

export function DetalleTarea({ route, navigation }: Props<'DetalleTarea'>) {
  const [tarea, setTarea] = useState(route.params.tarea);
  const [ocupado, setOcupado] = useState(false);

  async function ejecutar(accion: () => Promise<void>) {
    setOcupado(true);
    try {
      await accion();
      void sincronizarRecordatorios();
    } catch (e) {
      Alert.alert('No se pudo completar', mensajeDe(e));
    } finally {
      setOcupado(false);
    }
  }

  return (
    <Pantalla>
      <Tarjeta>
        <Text style={s.titulo}>{tarea.titulo}</Text>
        <Text style={{ color: colorPrioridad[tarea.prioridad], fontWeight: '700' }}>Prioridad {tarea.prioridad}</Text>
        <Text style={{ color: tarea.completada ? color.exito : color.textoSuave }}>
          {tarea.completada ? 'Completada' : 'Pendiente'}
        </Text>
        <Text>{tarea.fecha ? fechaLegible(tarea.fecha) : 'Se repite según su rutina'} · {tarea.hora ?? 'Sin hora'}</Text>
        {tarea.rutina && <Text>Rutina: {tarea.rutina.nombre}</Text>}
        <Text style={{ color: color.textoSuave }}>{tarea.descripcion || 'Sin descripción.'}</Text>
      </Tarjeta>
      {/* Una tarea de rutina solo se completa en el contexto de una fecha. */}
      {(tarea.tipo === 'PUNTUAL' || tarea.fecha) && (
        <Boton
          titulo={tarea.completada ? 'Marcar como pendiente' : 'Marcar como completada'}
          ocupado={ocupado}
          onPress={() => void ejecutar(async () => setTarea(await alternar(tarea)))}
        />
      )}
      <Boton titulo="Editar" variante="secundario" icono="create-outline"
        onPress={() => navigation.navigate('FormularioTarea', { tarea })} />
      <Boton titulo="Eliminar" variante="peligro" icono="trash-outline" ocupado={ocupado}
        onPress={() => confirmarEliminacion(
          tarea.tipo === 'RUTINA' ? 'La tarea se quitará de la rutina en todos sus días.' : 'La tarea se eliminará.',
          () => void ejecutar(async () => { await tareasApi.eliminar(tarea.id); navigation.popToTop(); }),
        )} />
    </Pantalla>
  );
}

export function FormularioTarea({ route, navigation }: Props<'FormularioTarea'>) {
  const { tarea, rutinaId } = route.params;
  const conFecha = !rutinaId && tarea?.tipo !== 'RUTINA';
  const [titulo, setTitulo] = useState(tarea?.titulo ?? '');
  const [descripcion, setDescripcion] = useState(tarea?.descripcion ?? '');
  const [fecha, setFecha] = useState(tarea?.fecha ?? route.params.fecha ?? hoy());
  const [hora, setHora] = useState(tarea?.hora ?? '');
  const [prioridad, setPrioridad] = useState<Prioridad>(tarea?.prioridad ?? 'MEDIA');
  const [intentado, setIntentado] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState('');

  const errores = {
    titulo: titulo.trim() ? '' : 'El título es obligatorio',
    fecha: !conFecha || fechaValida(fecha) ? '' : 'Usa el formato AAAA-MM-DD',
    hora: !hora || horaValida(hora) ? '' : 'Usa el formato HH:mm (ej. 08:30)',
  };

  async function guardar() {
    setIntentado(true);
    setError('');
    if (Object.values(errores).some(Boolean)) return;
    setOcupado(true);
    const datos = { titulo: titulo.trim(), descripcion: descripcion.trim() || null, hora: hora || null, prioridad };
    try {
      if (tarea) await tareasApi.editar(tarea.id, conFecha ? { ...datos, fecha } : datos);
      else if (rutinaId) await rutinasApi.agregarTarea(rutinaId, datos);
      else await tareasApi.crear({ ...datos, fecha });
      void sincronizarRecordatorios();
      navigation.popToTop();
    } catch (e) {
      setError(mensajeDe(e));
      setOcupado(false);
    }
  }

  return (
    <Pantalla>
      <Campo etiqueta="Título" value={titulo} onChangeText={setTitulo} maxLength={120} error={intentado ? errores.titulo : ''} />
      <Campo etiqueta="Descripción (opcional)" value={descripcion} onChangeText={setDescripcion} maxLength={500} multiline />
      {conFecha && (
        <View style={{ gap: 8 }}>
          <Campo etiqueta="Fecha (AAAA-MM-DD)" value={fecha} onChangeText={setFecha} maxLength={10}
            keyboardType="numbers-and-punctuation" error={intentado ? errores.fecha : ''} />
          <Chips opciones={[{ valor: '0', texto: 'Hoy' }, { valor: '1', texto: 'Mañana' }]} activas={[]}
            alPulsar={(v) => setFecha(sumarDias(hoy(), Number(v)))} />
        </View>
      )}
      <Campo etiqueta="Hora (opcional, HH:mm)" value={hora} onChangeText={setHora} maxLength={5}
        keyboardType="numbers-and-punctuation" placeholder="08:30" error={intentado ? errores.hora : ''} />
      <Chips opciones={(['BAJA', 'MEDIA', 'ALTA'] as const).map((p) => ({ valor: p, texto: p }))}
        activas={[prioridad]} alPulsar={setPrioridad} />
      {!!error && <Aviso mensaje={error} />}
      <Boton titulo="Guardar" onPress={guardar} ocupado={ocupado} />
    </Pantalla>
  );
}
