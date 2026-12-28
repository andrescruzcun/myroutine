import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useRef, useState } from 'react';

/**
 * Carga datos de la API cada vez que la pantalla recibe el foco.
 * `clave` identifica la consulta: si cambia, se descartan los datos anteriores.
 */
export function useRecurso<T>(clave: string, cargar: () => Promise<T>) {
  const [resultado, setResultado] = useState<{ clave: string; datos: T }>();
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(true);
  const turno = useRef(0);
  const cargarActual = useRef(cargar);
  cargarActual.current = cargar;

  const recargar = useCallback(async () => {
    const miTurno = ++turno.current;
    setCargando(true);
    setError(null);
    try {
      const datos = await cargarActual.current();
      if (miTurno === turno.current) setResultado({ clave, datos });
    } catch (e) {
      if (miTurno === turno.current) setError(e instanceof Error ? e.message : 'Ocurrió un error.');
    } finally {
      if (miTurno === turno.current) setCargando(false);
    }
  }, [clave]);

  useFocusEffect(
    useCallback(() => {
      void recargar();
    }, [recargar]),
  );

  return { datos: resultado?.clave === clave ? resultado.datos : undefined, error, cargando, recargar };
}
