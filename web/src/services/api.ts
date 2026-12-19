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

  const respuesta = await fetch(`${API_URL}/tareas`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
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
  datos: DatosTarea
): Promise<Tarea> {

  const respuesta = await fetch(`${API_URL}/tareas/${id}`, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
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

  const respuesta = await fetch(`${API_URL}/tareas/${id}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  if (!respuesta.ok) {
    throw new Error('No se pudo eliminar la tarea.')
  }
}