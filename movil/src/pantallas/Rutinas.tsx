import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useState } from 'react';
import { Alert, Text } from 'react-native';
import { rutinasApi } from '../api/servicios';
import { Aviso, Boton, Campo, Cargando, Chips, confirmarEliminacion, Pantalla, s, Tarjeta, Vacio } from '../componentes/ui';
import { useRecurso } from '../hooks/useRecurso';
import type { Props, Rutas } from '../navegacion/tipos';
import { sincronizarRecordatorios } from '../notificaciones/recordatorios';
import { color } from '../tema/tema';
import type { DiaSemana } from '../tipos/modelos';
import { DIAS, NOMBRE_DIA } from '../utils/fechas';

export function Rutinas() {
  const navegacion = useNavigation<NativeStackNavigationProp<Rutas>>();
  const { datos, error, cargando, recargar } = useRecurso('rutinas', rutinasApi.listar);

  return (
    <Pantalla refrescando={cargando && !!datos} alRefrescar={recargar}>
      <Boton titulo="Nueva rutina" icono="add" onPress={() => navegacion.navigate('FormularioRutina', {})} />
      {error && <Aviso mensaje={error} alReintentar={recargar} />}
      {!datos && cargando && <Cargando />}
      {datos?.length === 0 && <Vacio icono="repeat" texto="Aún no tienes rutinas." />}
      {datos?.map((r) => (
        <Tarjeta key={r.id}>
          <Text style={s.subtitulo}>{r.nombre}</Text>
          <Text style={{ color: color.primario }}>{r.dias.map((d) => NOMBRE_DIA[d].slice(0, 3)).join(' · ')}</Text>
          {r.tareas.map((t) => (
            <Tarjeta key={t.id} onPress={() => navegacion.navigate('DetalleTarea', {
              // Sin fecha: la plantilla se edita o elimina; el cumplimiento se marca desde "Tareas".
              tarea: { ...t, fecha: null, completada: false, tipo: 'RUTINA', rutina: { id: r.id, nombre: r.nombre } },
            })}>
              <Text>{t.hora ?? 'Sin hora'} · {t.titulo}</Text>
            </Tarjeta>
          ))}
          <Boton titulo="Agregar tarea" variante="secundario" icono="add"
            onPress={() => navegacion.navigate('FormularioTarea', { rutinaId: r.id })} />
          <Boton titulo="Editar rutina" variante="secundario" icono="create-outline"
            onPress={() => navegacion.navigate('FormularioRutina', { rutina: r })} />
        </Tarjeta>
      ))}
    </Pantalla>
  );
}

export function FormularioRutina({ route, navigation }: Props<'FormularioRutina'>) {
  const { rutina } = route.params;
  const [nombre, setNombre] = useState(rutina?.nombre ?? '');
  const [dias, setDias] = useState<DiaSemana[]>(rutina?.dias ?? []);
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState('');

  async function ejecutar(accion: () => Promise<unknown>) {
    setOcupado(true);
    setError('');
    try {
      await accion();
      void sincronizarRecordatorios();
      navigation.goBack();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Ocurrió un error.');
      setOcupado(false);
    }
  }

  function guardar() {
    if (!nombre.trim() || dias.length === 0) return setError('Escribe un nombre y elige al menos un día.');
    const ordenados = DIAS.filter((d) => dias.includes(d));
    void ejecutar(() => rutina ? rutinasApi.editar(rutina.id, nombre.trim(), ordenados) : rutinasApi.crear(nombre.trim(), ordenados));
  }

  return (
    <Pantalla>
      <Campo etiqueta="Nombre" value={nombre} onChangeText={setNombre} maxLength={100} />
      <Chips opciones={DIAS.map((d) => ({ valor: d, texto: NOMBRE_DIA[d] }))} activas={dias}
        alPulsar={(d) => setDias((a) => (a.includes(d) ? a.filter((x) => x !== d) : [...a, d]))} />
      {!!error && <Aviso mensaje={error} />}
      <Boton titulo="Guardar" onPress={guardar} ocupado={ocupado} />
      {rutina && (
        <Boton titulo="Eliminar rutina" variante="peligro" icono="trash-outline" ocupado={ocupado}
          onPress={() => confirmarEliminacion('Se eliminarán la rutina y sus tareas.',
            () => void ejecutar(() => rutinasApi.eliminar(rutina.id)))} />
      )}
    </Pantalla>
  );
}
