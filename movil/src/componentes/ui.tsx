import { Ionicons } from '@expo/vector-icons';
import { ReactNode } from 'react';
import {
  ActivityIndicator, Alert, KeyboardAvoidingView, Pressable, RefreshControl, ScrollView,
  StyleSheet, Text, TextInput, TextInputProps, View,
} from 'react-native';
import { color, espacio, radio } from '../tema/tema';

export type Icono = keyof typeof Ionicons.glyphMap;

export function Pantalla({ children, refrescando, alRefrescar }: {
  children: ReactNode; refrescando?: boolean; alRefrescar?: () => void;
}) {
  return (
    <KeyboardAvoidingView style={s.fondo} behavior="padding">
      <ScrollView
        contentContainerStyle={s.contenido}
        keyboardShouldPersistTaps="handled"
        refreshControl={alRefrescar && <RefreshControl refreshing={!!refrescando} onRefresh={alRefrescar} />}
      >
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export function Tarjeta({ children, onPress }: { children: ReactNode; onPress?: () => void }) {
  return (
    <Pressable disabled={!onPress} onPress={onPress} style={({ pressed }) => [s.tarjeta, pressed && s.presionado]}>
      {children}
    </Pressable>
  );
}

export function Boton({ titulo, onPress, variante = 'primario', icono, ocupado }: {
  titulo: string; onPress: () => void; variante?: 'primario' | 'secundario' | 'peligro'; icono?: Icono; ocupado?: boolean;
}) {
  const fondo = { primario: color.primario, secundario: color.primarioSuave, peligro: color.peligroSuave }[variante];
  const tinta = { primario: '#FFFFFF', secundario: color.primario, peligro: color.peligro }[variante];
  return (
    <Pressable
      accessibilityRole="button"
      disabled={ocupado}
      onPress={onPress}
      style={({ pressed }) => [s.boton, { backgroundColor: fondo }, (pressed || ocupado) && s.presionado]}
    >
      {ocupado ? <ActivityIndicator color={tinta} /> : (
        <>
          {icono && <Ionicons name={icono} size={18} color={tinta} />}
          <Text style={[s.botonTexto, { color: tinta }]}>{titulo}</Text>
        </>
      )}
    </Pressable>
  );
}

export function Campo({ etiqueta, error, ...props }: TextInputProps & { etiqueta: string; error?: string }) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={s.etiqueta}>{etiqueta}</Text>
      <TextInput
        accessibilityLabel={etiqueta}
        placeholderTextColor={color.textoSuave}
        style={[s.entrada, props.multiline && s.multilinea, !!error && { borderColor: color.peligro }]}
        {...props}
      />
      {!!error && <Text style={s.error}>{error}</Text>}
    </View>
  );
}

export function Chips<T extends string>({ opciones, activas, alPulsar }: {
  opciones: { valor: T; texto: string }[]; activas: NoInfer<T>[]; alPulsar: (v: NoInfer<T>) => void;
}) {
  return (
    <View style={s.chips}>
      {opciones.map((o) => {
        const activa = activas.includes(o.valor);
        return (
          <Pressable
            key={o.valor}
            accessibilityRole="button"
            accessibilityState={{ selected: activa }}
            onPress={() => alPulsar(o.valor)}
            style={[s.chip, activa && s.chipActivo]}
          >
            <Text style={{ color: activa ? '#FFFFFF' : color.texto, fontWeight: '600' }}>{o.texto}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Aviso({ mensaje, alReintentar }: { mensaje: string; alReintentar?: () => void }) {
  return (
    <View style={s.aviso} accessibilityLiveRegion="polite">
      <Text style={{ color: color.peligro }}>{mensaje}</Text>
      {alReintentar && <Boton titulo="Reintentar" variante="secundario" onPress={alReintentar} />}
    </View>
  );
}

export function Vacio({ icono, texto }: { icono: Icono; texto: string }) {
  return (
    <View style={s.vacio}>
      <Ionicons name={icono} size={44} color={color.textoSuave} />
      <Text style={s.suave}>{texto}</Text>
    </View>
  );
}

export function Cargando({ texto = 'Cargando…' }: { texto?: string }) {
  return (
    <View style={s.vacio}>
      <ActivityIndicator size="large" color={color.primario} />
      <Text style={s.suave}>{texto}</Text>
    </View>
  );
}

export function confirmarEliminacion(mensaje: string, eliminar: () => void) {
  Alert.alert('Confirmar eliminación', mensaje, [
    { text: 'Cancelar', style: 'cancel' },
    { text: 'Eliminar', style: 'destructive', onPress: eliminar },
  ]);
}

export const s = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: color.fondo },
  contenido: { padding: espacio.m, gap: espacio.m, paddingBottom: 48, width: '100%', maxWidth: 640, alignSelf: 'center' },
  tarjeta: { backgroundColor: color.superficie, borderRadius: radio.l, padding: espacio.m, gap: espacio.s, borderWidth: 1, borderColor: color.borde },
  presionado: { opacity: 0.7 },
  boton: { flexDirection: 'row', gap: espacio.s, minHeight: 50, borderRadius: radio.m, alignItems: 'center', justifyContent: 'center', paddingHorizontal: espacio.m },
  botonTexto: { fontSize: 16, fontWeight: '700' },
  etiqueta: { fontWeight: '600', color: color.texto },
  entrada: { backgroundColor: color.superficie, borderWidth: 1, borderColor: color.borde, borderRadius: radio.m, paddingHorizontal: espacio.m, minHeight: 50, fontSize: 16, color: color.texto },
  multilinea: { minHeight: 96, paddingVertical: 12, textAlignVertical: 'top' },
  error: { color: color.peligro, fontSize: 13 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: espacio.s },
  chip: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 999, backgroundColor: color.superficie, borderWidth: 1, borderColor: color.borde },
  chipActivo: { backgroundColor: color.primario, borderColor: color.primario },
  aviso: { backgroundColor: color.peligroSuave, borderRadius: radio.m, padding: espacio.m, gap: espacio.s },
  vacio: { alignItems: 'center', padding: espacio.l, gap: espacio.s },
  suave: { color: color.textoSuave, textAlign: 'center' },
  titulo: { fontSize: 24, fontWeight: '800', color: color.texto },
  subtitulo: { fontSize: 17, fontWeight: '700', color: color.texto },
  fila: { flexDirection: 'row', alignItems: 'center', gap: espacio.s },
});
