import * as SecureStore from 'expo-secure-store';
import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from 'react';
import { alExpirarSesion, ErrorApi, establecerToken } from '../api/cliente';
import { authApi } from '../api/servicios';
import { cancelarRecordatorios } from '../notificaciones/recordatorios';
import type { Usuario } from '../tipos/modelos';

const CLAVE = 'myroutine.token';

interface Sesion {
  estado: 'cargando' | 'anonimo' | 'autenticado' | 'sinConexion';
  usuario: Usuario | null;
  aviso: string | null;
  iniciarSesion: (correo: string, contrasena: string) => Promise<void>;
  cerrarSesion: (aviso?: string) => Promise<void>;
  restaurar: () => Promise<void>;
}

const Contexto = createContext<Sesion | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [estado, setEstado] = useState<Sesion['estado']>('cargando');
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  const cerrarSesion = useCallback(async (mensaje?: string) => {
    establecerToken(null);
    setUsuario(null);
    setAviso(mensaje ?? null);
    setEstado('anonimo');
    await Promise.all([SecureStore.deleteItemAsync(CLAVE).catch(() => {}), cancelarRecordatorios()]);
  }, []);

  const restaurar = useCallback(async () => {
    setEstado('cargando');
    try {
      const token = await SecureStore.getItemAsync(CLAVE);
      if (!token) return setEstado('anonimo');
      establecerToken(token);
      setUsuario(await authApi.perfil());
      setEstado('autenticado');
    } catch (e) {
      // Un 401 ya cierra la sesión desde el cliente HTTP. 404: la cuenta ya no existe.
      if (e instanceof ErrorApi && e.estado === 401) return;
      if (e instanceof ErrorApi && e.estado === 404) return cerrarSesion();
      setEstado('sinConexion'); // se conserva el token para reintentar
    }
  }, [cerrarSesion]);

  useEffect(() => {
    alExpirarSesion(() => void cerrarSesion('Tu sesión venció. Inicia sesión nuevamente.'));
    void restaurar();
  }, [cerrarSesion, restaurar]);

  const iniciarSesion = useCallback(async (correo: string, contrasena: string) => {
    const r = await authApi.login(correo.trim().toLowerCase(), contrasena);
    await SecureStore.setItemAsync(CLAVE, r.token);
    establecerToken(r.token);
    setUsuario(r.usuario);
    setAviso(null);
    setEstado('autenticado');
  }, []);

  return (
    <Contexto.Provider value={{ estado, usuario, aviso, iniciarSesion, cerrarSesion, restaurar }}>
      {children}
    </Contexto.Provider>
  );
}

export function useAuth() {
  const sesion = useContext(Contexto);
  if (!sesion) throw new Error('useAuth requiere AuthProvider');
  return sesion;
}
