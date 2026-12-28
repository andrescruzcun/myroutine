import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';
import { color, colorPrioridad } from '../tema/tema';
import type { Tarea } from '../tipos/modelos';
import { s, Tarjeta } from './ui';

export function TarjetaTarea({ tarea, onPress, alAlternar }: {
  tarea: Tarea; onPress: () => void; alAlternar?: () => void;
}) {
  return (
    <Tarjeta onPress={onPress}>
      <View style={s.fila}>
        <Pressable
          hitSlop={10}
          disabled={!alAlternar}
          onPress={alAlternar}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: tarea.completada }}
          accessibilityLabel={`Completar ${tarea.titulo}`}
        >
          <Ionicons
            name={tarea.completada ? 'checkmark-circle' : 'ellipse-outline'}
            size={28}
            color={tarea.completada ? color.exito : color.textoSuave}
          />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={[s.subtitulo, tarea.completada && { textDecorationLine: 'line-through', color: color.textoSuave }]}>
            {tarea.titulo}
          </Text>
          <Text style={{ color: color.textoSuave }}>
            {[tarea.hora ?? 'Sin hora', tarea.rutina?.nombre ?? (alAlternar ? null : tarea.fecha)].filter(Boolean).join(' · ')}
          </Text>
        </View>
        <Text style={{ color: colorPrioridad[tarea.prioridad], fontWeight: '700', fontSize: 12 }}>{tarea.prioridad}</Text>
      </View>
    </Tarjeta>
  );
}
