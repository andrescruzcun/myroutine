import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { horariosApi } from '../api/servicios';
import { Aviso, Boton, Campo, Cargando, Chips, confirmarEliminacion, Pantalla, s, Tarjeta, Vacio } from '../componentes/ui';
import { useRecurso } from '../hooks/useRecurso';
import type { Props, Rutas } from '../navegacion/tipos';
import { color } from '../tema/tema';
import type { DiaSemana } from '../tipos/modelos';
import { DIAS, diaDe, hoy, NOMBRE_DIA } from '../utils/fechas';
import { horaValida } from '../utils/validacion';

export function Horarios() {
  const navegacion = useNavigation<NativeStackNavigationProp<Rutas>>();
  const { datos, error, cargando, recargar } = useRecurso('horarios', horariosApi.listar);

  return (
    <Pantalla refrescando={cargando && !!datos} alRefrescar={recargar}>
      <Boton titulo="Nuevo bloque" icono="add" onPress={() => navegacion.navigate('FormularioHorario', {})} />
      {error && <Aviso mensaje={error} alReintentar={recargar} />}
      {!datos && cargando && <Cargando />}
      {datos?.length === 0 && <Vacio icono="calendar-outline" texto="Aún no tienes horarios registrados." />}
      {DIAS.map((dia) => {
        const bloques = datos?.filter((h) => h.dia === dia) ?? [];
        if (bloques.length === 0) return null;
        return (
          <View key={dia} style={{ gap: 8 }}>
            <Text style={s.subtitulo}>{NOMBRE_DIA[dia]}{dia === diaDe(hoy()) ? ' · Hoy' : ''}</Text>
            {bloques.map((h) => (
              <Tarjeta key={h.id} onPress={() => navegacion.navigate('FormularioHorario', { horario: h })}>
                <Text style={{ color: color.primario, fontWeight: '700' }}>{h.horaInicio} – {h.horaFin}</Text>
                <Text style={{ color: color.texto }}>{h.actividad}</Text>
              </Tarjeta>
            ))}
          </View>
        );
      })}
    </Pantalla>
  );
}

export function FormularioHorario({ route, navigation }: Props<'FormularioHorario'>) {
  const { horario } = route.params;
  const [dia, setDia] = useState<DiaSemana>(horario?.dia ?? diaDe(hoy()));
  const [horaInicio, setInicio] = useState(horario?.horaInicio ?? '');
  const [horaFin, setFin] = useState(horario?.horaFin ?? '');
  const [actividad, setActividad] = useState(horario?.actividad ?? '');
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState('');

  async function ejecutar(accion: () => Promise<unknown>) {
    setOcupado(true);
    setError('');
    try {
      await accion();
      navigation.goBack();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Ocurrió un error.');
      setOcupado(false);
    }
  }

  function guardar() {
    if (!actividad.trim()) return setError('La actividad es obligatoria.');
    if (!horaValida(horaInicio) || !horaValida(horaFin)) return setError('Usa horas en formato HH:mm (ej. 07:00).');
    if (horaFin <= horaInicio) return setError('La hora de fin debe ser posterior a la de inicio.');
    const datos = { dia, horaInicio, horaFin, actividad: actividad.trim() };
    void ejecutar(() => (horario ? horariosApi.editar(horario.id, datos) : horariosApi.crear(datos)));
  }

  return (
    <Pantalla>
      <Chips opciones={DIAS.map((d) => ({ valor: d, texto: NOMBRE_DIA[d] }))} activas={[dia]} alPulsar={setDia} />
      <Campo etiqueta="Actividad" value={actividad} onChangeText={setActividad} maxLength={120} />
      <Campo etiqueta="Hora de inicio" value={horaInicio} onChangeText={setInicio} maxLength={5}
        keyboardType="numbers-and-punctuation" placeholder="07:00" />
      <Campo etiqueta="Hora de fin" value={horaFin} onChangeText={setFin} maxLength={5}
        keyboardType="numbers-and-punctuation" placeholder="09:00" />
      {!!error && <Aviso mensaje={error} />}
      <Boton titulo="Guardar" onPress={guardar} ocupado={ocupado} />
      {horario && (
        <Boton titulo="Eliminar" variante="peligro" icono="trash-outline" ocupado={ocupado}
          onPress={() => confirmarEliminacion('Se eliminará este bloque.',
            () => void ejecutar(() => horariosApi.eliminar(horario.id)))} />
      )}
    </Pantalla>
  );
}
