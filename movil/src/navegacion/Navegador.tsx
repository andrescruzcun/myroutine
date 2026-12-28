import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View } from 'react-native';
import { useAuth } from '../auth/AuthContext';
import { Aviso, Boton, Cargando, Icono, s } from '../componentes/ui';
import { Bienvenida, Login, Registro } from '../pantallas/Acceso';
import { FormularioHorario, Horarios } from '../pantallas/Horarios';
import { Inicio } from '../pantallas/Inicio';
import { Perfil } from '../pantallas/Perfil';
import { FormularioRutina, Rutinas } from '../pantallas/Rutinas';
import { DetalleTarea, FormularioTarea, Tareas } from '../pantallas/Tareas';
import { color } from '../tema/tema';
import type { Rutas } from './tipos';

const Pila = createNativeStackNavigator<Rutas>();
const Pestanas = createBottomTabNavigator();

const ICONOS: Record<string, Icono> = {
  Inicio: 'home', Tareas: 'checkbox', Rutinas: 'repeat', Horarios: 'calendar', Perfil: 'person',
};

function Principal() {
  return (
    <Pestanas.Navigator
      screenOptions={({ route }) => ({
        tabBarActiveTintColor: color.primario,
        tabBarIcon: ({ color: tinta, size }) => <Ionicons name={ICONOS[route.name]} size={size} color={tinta} />,
      })}
    >
      <Pestanas.Screen name="Inicio" component={Inicio} options={{ title: 'MyRoutine', tabBarLabel: 'Inicio' }} />
      <Pestanas.Screen name="Tareas" component={Tareas} />
      <Pestanas.Screen name="Rutinas" component={Rutinas} />
      <Pestanas.Screen name="Horarios" component={Horarios} />
      <Pestanas.Screen name="Perfil" component={Perfil} />
    </Pestanas.Navigator>
  );
}

const tema = { ...DefaultTheme, colors: { ...DefaultTheme.colors, primary: color.primario, background: color.fondo } };

export function Navegador() {
  const { estado, restaurar, cerrarSesion } = useAuth();

  if (estado === 'cargando' || estado === 'sinConexion') {
    return (
      <View style={[s.fondo, s.contenido, { justifyContent: 'center' }]}>
        {estado === 'cargando' ? (
          <Cargando texto="Conectando con MyRoutine… La primera vez puede tardar un minuto." />
        ) : (
          <>
            <Aviso mensaje="No fue posible conectar con el servidor." alReintentar={restaurar} />
            <Boton titulo="Cerrar sesión" variante="peligro" onPress={() => void cerrarSesion()} />
          </>
        )}
      </View>
    );
  }

  // Las pantallas privadas solo existen cuando hay sesión.
  return (
    <NavigationContainer theme={tema}>
      <Pila.Navigator>
        {estado === 'autenticado' ? (
          <>
            <Pila.Screen name="Principal" component={Principal} options={{ headerShown: false }} />
            <Pila.Screen name="DetalleTarea" component={DetalleTarea} options={{ title: 'Detalle' }} />
            <Pila.Screen name="FormularioTarea" component={FormularioTarea} options={{ title: 'Tarea' }} />
            <Pila.Screen name="FormularioRutina" component={FormularioRutina} options={{ title: 'Rutina' }} />
            <Pila.Screen name="FormularioHorario" component={FormularioHorario} options={{ title: 'Bloque de horario' }} />
          </>
        ) : (
          <>
            <Pila.Screen name="Bienvenida" component={Bienvenida} options={{ headerShown: false }} />
            <Pila.Screen name="Login" component={Login} options={{ title: 'Iniciar sesión' }} />
            <Pila.Screen name="Registro" component={Registro} options={{ title: 'Crear cuenta' }} />
          </>
        )}
      </Pila.Navigator>
    </NavigationContainer>
  );
}
