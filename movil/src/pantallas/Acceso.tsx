import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { authApi } from '../api/servicios';
import { useAuth } from '../auth/AuthContext';
import { Aviso, Boton, Campo, Pantalla, s } from '../componentes/ui';
import type { Props } from '../navegacion/tipos';
import { color, espacio } from '../tema/tema';
import { correoValido } from '../utils/validacion';

export function Bienvenida({ navigation }: Props<'Bienvenida'>) {
  const { aviso } = useAuth();
  return (
    <View style={{ flex: 1, backgroundColor: color.primario, justifyContent: 'center', padding: espacio.l, gap: espacio.l }}>
      <View style={{ alignItems: 'center', gap: espacio.s }}>
        <Ionicons name="checkmark-done-circle" size={96} color="#FFFFFF" />
        <Text style={{ color: '#FFFFFF', fontSize: 36, fontWeight: '800' }}>MyRoutine</Text>
        <Text style={{ color: '#E0E7FF', fontSize: 16, textAlign: 'center' }}>
          Organiza tus tareas, rutinas y horarios en un solo lugar.
        </Text>
      </View>
      {aviso && <Aviso mensaje={aviso} />}
      <Boton titulo="Iniciar sesión" variante="secundario" onPress={() => navigation.navigate('Login')} />
      <Boton titulo="Crear una cuenta" variante="secundario" onPress={() => navigation.navigate('Registro')} />
    </View>
  );
}

function FormularioAcceso({ registro }: { registro: boolean }) {
  const { iniciarSesion } = useAuth();
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [intentado, setIntentado] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState('');

  const errores = {
    nombre: registro && nombre.trim().length < 2 ? 'Escribe al menos 2 caracteres' : '',
    correo: correoValido(correo) ? '' : 'Correo electrónico inválido',
    contrasena: registro
      ? contrasena.length < 8 ? 'Mínimo 8 caracteres' : ''
      : contrasena ? '' : 'La contraseña es obligatoria',
  };

  async function enviar() {
    setIntentado(true);
    setError('');
    if (Object.values(errores).some(Boolean)) return;
    setOcupado(true);
    try {
      if (registro) await authApi.registro(nombre.trim(), correo.trim().toLowerCase(), contrasena);
      await iniciarSesion(correo, contrasena);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo continuar.');
      setOcupado(false);
    }
  }

  return (
    <Pantalla>
      <Text style={s.titulo}>{registro ? 'Crea tu cuenta' : 'Bienvenido de nuevo'}</Text>
      {registro && (
        <Campo etiqueta="Nombre" value={nombre} onChangeText={setNombre} maxLength={100}
          error={intentado ? errores.nombre : ''} />
      )}
      <Campo etiqueta="Correo" value={correo} onChangeText={setCorreo} keyboardType="email-address"
        autoCapitalize="none" autoCorrect={false} autoComplete="email" maxLength={150}
        error={intentado ? errores.correo : ''} />
      <Campo etiqueta="Contraseña" value={contrasena} onChangeText={setContrasena} secureTextEntry
        autoCapitalize="none" maxLength={72} onSubmitEditing={enviar}
        error={intentado ? errores.contrasena : ''} />
      {!!error && <Aviso mensaje={error} />}
      <Boton titulo={registro ? 'Registrarme' : 'Entrar'} onPress={enviar} ocupado={ocupado} />
      {ocupado && <Text style={s.suave}>El servidor puede tardar hasta un minuto en responder.</Text>}
    </Pantalla>
  );
}

export const Login = () => <FormularioAcceso registro={false} />;
export const Registro = () => <FormularioAcceso registro />;
