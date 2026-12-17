const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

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

  const respuesta = await fetch(`${API_URL}/usuarios/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  if (!respuesta.ok) {
    throw new Error('No se pudo consultar el perfil.')
  }

  return respuesta.json()
}

export interface Tarea {
  id: number
  titulo: string
  descripcion?: string | null
  fecha: string
  hora?: string | null
  prioridad: 'BAJA' | 'MEDIA' | 'ALTA'
  completada: boolean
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

  const respuesta = await fetch(
    `${API_URL}/tareas?fecha=${fecha}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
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

  const respuesta = await fetch(
    `${API_URL}/tareas/progreso?fecha=${fecha}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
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

  const respuesta = await fetch(`${API_URL}/tareas/${id}/estado`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${token}`,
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