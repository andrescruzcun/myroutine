const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

let notificarSesionVencida: (token: string) => void = () => {}

export function alVencerSesion(manejador: (token: string) => void) {
  notificarSesionVencida = manejador
}

/** Petición autenticada. Un 401 indica que el token venció o dejó de ser válido. */
async function solicitarConSesion(
  token: string,
  url: string,
  opciones: RequestInit = {}
): Promise<Response> {

  const respuesta = await fetch(url, {
    ...opciones,
    headers: {
      ...opciones.headers,
      Authorization: `Bearer ${token}`,
    },
  })

  if (respuesta.status === 401) {
    notificarSesionVencida(token)
    throw new Error('Tu sesión venció. Inicia sesión nuevamente.')
  }

  return respuesta
}

export async function iniciarSesion(
  correo: string,
  contrasena: string
): Promise<{ token: string }> {

  const respuesta = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      correo,
      contrasena,
    }),
  })

  if (!respuesta.ok) {
    throw new Error(
      respuesta.status === 401
        ? 'Correo o contraseña incorrectos.'
        : `Error del servidor (${respuesta.status}).`
    )
  }

  return respuesta.json()
}

export interface Usuario {
  id: number
  nombre: string
  correo: string
}

export async function obtenerPerfil(
  token: string
): Promise<Usuario> {

  const respuesta = await solicitarConSesion(token, `${API_URL}/usuarios/me`)

  if (!respuesta.ok) {
    throw new Error('No se pudo consultar el perfil.')
  }

  return respuesta.json()
}

export interface Tarea {
  id: number
  titulo: string
  descripcion?: string | null
  fecha: string | null
  hora?: string | null
  prioridad: 'BAJA' | 'MEDIA' | 'ALTA'
  completada: boolean
  tipo: 'PUNTUAL' | 'RUTINA'
}

export interface Progreso {
  total: number
  completadas: number
  porcentaje: number
}

export async function obtenerTareas(
  token: string,
  fecha: string
): Promise<Tarea[]> {

  const respuesta = await solicitarConSesion(
    token,
    `${API_URL}/tareas?fecha=${fecha}`
  )

  if (!respuesta.ok) {
    throw new Error('No se pudieron consultar las tareas.')
  }

  return respuesta.json()
}

export async function obtenerProgreso(
  token: string,
  fecha: string
): Promise<Progreso> {

  const respuesta = await solicitarConSesion(
    token,
    `${API_URL}/tareas/progreso?fecha=${fecha}`
  )

  if (!respuesta.ok) {
    throw new Error('No se pudo consultar el progreso.')
  }

  return respuesta.json()
}

export async function cambiarEstadoTarea(
  token: string,
  id: number,
  completada: boolean,
  fecha: string
): Promise<Tarea> {

  const respuesta = await solicitarConSesion(token, `${API_URL}/tareas/${id}/estado`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      completada,
      fecha,
    }),
  })

  if (!respuesta.ok) {
    throw new Error('No se pudo actualizar la tarea.')
  }

  return respuesta.json()
}

export async function registrarUsuario(
  nombre: string,
  correo: string,
  contrasena: string
): Promise<Usuario> {

  const respuesta = await fetch(`${API_URL}/auth/registro`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      nombre,
      correo,
      contrasena,
    }),
  })

  if (!respuesta.ok) {
    if (respuesta.status === 409) {
      throw new Error('El correo ya está registrado.')
    }

    if (respuesta.status === 400) {
      throw new Error('Revisa los datos ingresados.')
    }

    throw new Error('No se pudo registrar el usuario.')
  }

  return respuesta.json()
}

export interface DatosTarea {
  titulo: string
  descripcion: string | null
  fecha: string
  hora: string | null
  prioridad: Tarea['prioridad']
}

export async function crearTarea(
  token: string,
  datos: DatosTarea
): Promise<Tarea> {

  const respuesta = await solicitarConSesion(token, `${API_URL}/tareas`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(datos),
  })

  if (!respuesta.ok) {
    throw new Error('No se pudo crear la tarea.')
  }

  return respuesta.json()
}

export async function editarTarea(
  token: string,
  id: number,
  datos: Partial<DatosTarea>
): Promise<Tarea> {

  const respuesta = await solicitarConSesion(token, `${API_URL}/tareas/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(datos),
  })

  if (!respuesta.ok) {
    throw new Error('No se pudo editar la tarea.')
  }

  return respuesta.json()
}

export async function eliminarTarea(
  token: string,
  id: number
): Promise<void> {

  const respuesta = await solicitarConSesion(token, `${API_URL}/tareas/${id}`, {
    method: 'DELETE',
  })

  if (!respuesta.ok) {
    throw new Error('No se pudo eliminar la tarea.')
  }
}

export type DiaSemana =
  | 'LUNES'
  | 'MARTES'
  | 'MIERCOLES'
  | 'JUEVES'
  | 'VIERNES'
  | 'SABADO'
  | 'DOMINGO'

export type DatosActividad = Omit<DatosTarea, 'fecha'>

export interface ActividadRutina extends DatosActividad {
  id: number
}

export interface Rutina {
  id: number
  nombre: string
  dias: DiaSemana[]
  tareas: ActividadRutina[]
}

export interface DatosRutina {
  nombre: string
  dias: DiaSemana[]
}

async function solicitudRutina(
  token: string,
  ruta: string,
  metodo: string,
  datos?: DatosRutina | DatosActividad
): Promise<Response> {

  const respuesta = await solicitarConSesion(token, `${API_URL}${ruta}`, {
    method: metodo,
    headers: {
      'Content-Type': 'application/json',
    },
    body: datos ? JSON.stringify(datos) : undefined,
  })

  if (!respuesta.ok) {
    throw new Error(
      `No se pudo completar la operación (${respuesta.status}).`
    )
  }

  return respuesta
}

export async function obtenerRutinas(
  token: string
): Promise<Rutina[]> {

  const respuesta = await solicitudRutina(
    token, '/rutinas', 'GET'
  )

  return respuesta.json()
}

export async function guardarRutina(
  token: string,
  id: number | null,
  datos: DatosRutina
): Promise<void> {

  await solicitudRutina(
    token,
    id === null ? '/rutinas' : `/rutinas/${id}`,
    id === null ? 'POST' : 'PUT',
    datos
  )
}

export async function agregarActividad(
  token: string,
  rutinaId: number,
  datos: DatosActividad
): Promise<void> {

  await solicitudRutina(
    token,
    `/rutinas/${rutinaId}/tareas`,
    'POST',
    datos
  )
}

export async function eliminarRutina(
  token: string,
  id: number
): Promise<void> {

  await solicitudRutina(
    token, `/rutinas/${id}`, 'DELETE'
  )
}

export interface DatosBloqueHorario {
  dia: DiaSemana
  horaInicio: string
  horaFin: string
  actividad: string
}

export interface BloqueHorario extends DatosBloqueHorario {
  id: number
}

export async function obtenerHorarios(
  token: string
): Promise<BloqueHorario[]> {

  const respuesta = await solicitarConSesion(token, `${API_URL}/horarios`)

  if (!respuesta.ok) {
    throw new Error('No se pudieron consultar los horarios.')
  }

  return respuesta.json()
}

export async function guardarBloqueHorario(
  token: string,
  id: number | null,
  datos: DatosBloqueHorario
): Promise<void> {

  const respuesta = await solicitarConSesion(
    token,
    id === null
      ? `${API_URL}/horarios`
      : `${API_URL}/horarios/${id}`,
    {
      method: id === null ? 'POST' : 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(datos),
    }
  )

  if (!respuesta.ok) {
    throw new Error(
      `No se pudo guardar el horario (${respuesta.status}).`
    )
  }
}

export async function eliminarBloqueHorario(
  token: string,
  id: number
): Promise<void> {

  const respuesta = await solicitarConSesion(token, `${API_URL}/horarios/${id}`, {
    method: 'DELETE',
  })

  if (!respuesta.ok) {
    throw new Error('No se pudo eliminar el horario.')
  }
}