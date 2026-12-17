import { useEffect, useState } from 'react'
import {
  obtenerTareas,
  obtenerProgreso,
  cambiarEstadoTarea,
} from '../services/api'
import type { Usuario, Tarea, Progreso } from '../services/api'

interface DashboardProps {
  token: string
  usuario: Usuario
  cerrarSesion: () => void
}

function Dashboard({
  token,
  usuario,
  cerrarSesion,
}: DashboardProps) {

  const [fecha, setFecha] = useState(
    () => new Date().toLocaleDateString('sv-SE', {
      timeZone: 'America/Bogota',
    })
  )

  const [tareas, setTareas] = useState<Tarea[]>([])
  const [progreso, setProgreso] = useState<Progreso | null>(null)
  const [error, setError] = useState('')
  const [revision, setRevision] = useState(0)
  const [actualizando, setActualizando] = useState(false)

  useEffect(() => {
    let activo = true

    async function cargarDatos() {
      try {
        const [lista, resumen] = await Promise.all([
          obtenerTareas(token, fecha),
          obtenerProgreso(token, fecha),
        ])

        if (activo) {
          setTareas(lista)
          setProgreso(resumen)
          setError('')
        }
      } catch (error) {
        if (activo) {
          setError(
            error instanceof Error
              ? error.message
              : 'Error al cargar los datos.'
          )
        }
      }
    }

    cargarDatos()

    return () => {
      activo = false
    }
  }, [token, fecha, revision])

  return (
    <main className="dashboard">

      <header className="dashboard-header">
        <h1>MyRoutine</h1>
        <button onClick={cerrarSesion}>Cerrar sesión</button>
      </header>

      <h2>¡Bienvenido, {usuario.nombre}!</h2>

      <div className="agenda-controls">
        <label htmlFor="fecha">Fecha de la agenda</label>

        <input
          id="fecha"
          type="date"
          value={fecha}
          disabled={actualizando}
          onChange={(e) => {
            if (e.target.value) {
              setFecha(e.target.value)
              setProgreso(null)
              setTareas([])
              setError('')
            }
          }}
        />

        <button disabled={actualizando} onClick={() => {
          setProgreso(null)
          setError('')
          setRevision((valor) => valor + 1)
        }}>
          Actualizar
        </button>
      </div>

      {error && <p role="alert">{error}</p>}

      {!progreso && !error && <p>Cargando agenda...</p>}

      {progreso && (
        <>
          <section className="stats-grid">
            <article className="stat-card">
              <p>Tareas del día</p>
              <strong>{progreso.total}</strong>
            </article>

            <article className="stat-card">
              <p>Completadas</p>
              <strong>{progreso.completadas}</strong>
            </article>

            <article className="stat-card">
              <p>Pendientes</p>
              <strong>
                {progreso.total - progreso.completadas}
              </strong>
            </article>

            <article className="stat-card">
              <p>Progreso diario</p>
              <strong>{progreso.porcentaje}%</strong>
            </article>
          </section>

          <section className="task-panel">
            <h2>Mi agenda</h2>

            {tareas.length === 0 && (
              <p>No hay tareas programadas para esta fecha.</p>
            )}

            {tareas.map((tarea) => (
              <article className="task-item" key={tarea.id}>
                <div>
                  <span>{tarea.hora || 'Sin hora'}</span>
                  <h3 className={tarea.completada ? 'task-done' : ''}>
                    <label className="task-check">
                        <input
                        type="checkbox"
                        checked={tarea.completada}
                        disabled={actualizando}
                        onChange={() => manejarEstado(tarea)}
                        />
                        {tarea.titulo}
                    </label>
                    </h3>
                  <p>Prioridad: {tarea.prioridad}</p>
                </div>

                <span className={
                  tarea.completada
                    ? 'status completed'
                    : 'status pending'
                }>
                  {tarea.completada ? 'Completada' : 'Pendiente'}
                </span>
              </article>
            ))}
          </section>
        </>
      )}
    </main>
  )
  async function manejarEstado(tarea: Tarea) {
  setActualizando(true)
  setError('')

  try {
    await cambiarEstadoTarea(
      token,
      tarea.id,
      !tarea.completada,
      fecha
    )

    setProgreso(null)
    setRevision((valor) => valor + 1)
  } catch (error) {
    setError(
      error instanceof Error
        ? error.message
        : 'No se pudo actualizar la tarea.'
    )
  } finally {
    setActualizando(false)
  }
}
}

export default Dashboard