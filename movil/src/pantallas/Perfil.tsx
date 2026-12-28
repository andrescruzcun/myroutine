import { Ionicons } from '@expo/vector-icons';
import { Text, View } from 'react-native';
import { authApi } from '../api/servicios';
import { useAuth } from '../auth/AuthContext';
import { Aviso, Boton, Cargando, Pantalla, s, Tarjeta } from '../componentes/ui';
import { useRecurso } from '../hooks/useRecurso';
import { color } from '../tema/tema';

// Solo lectura: la API no ofrece endpoints para modificar el perfil.
export function Perfil() {
  const { cerrarSesion } = useAuth();
  const { datos, error, cargando, recargar } = useRecurso('perfil', authApi.perfil);

  return (
    <Pantalla refrescando={cargando && !!datos} alRefrescar={recargar}>
      {error && <Aviso mensaje={error} alReintentar={recargar} />}
      {!datos && cargando && <Cargando />}
      {datos && (
        <Tarjeta>
          <View style={{ alignItems: 'center', gap: 6 }}>
            <Ionicons name="person-circle" size={88} color={color.primario} />
            <Text style={s.titulo}>{datos.nombre}</Text>
            <Text style={{ color: color.textoSuave }}>{datos.correo}</Text>
            {datos.creadoEn && (
              <Text style={{ color: color.textoSuave }}>Miembro desde {datos.creadoEn.slice(0, 10)}</Text>
            )}
          </View>
        </Tarjeta>
      )}
      <Boton titulo="Cerrar sesión" variante="peligro" icono="log-out-outline" onPress={() => void cerrarSesion()} />
    </Pantalla>
  );
}
