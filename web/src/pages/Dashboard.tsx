import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'

import {
  obtenerTareas,
  obtenerProgreso,
  cambiarEstadoTarea,
  crearTarea,
  editarTarea,
  eliminarTarea,
} from '../services/api'

import type {
  Usuario,
  Tarea,
  Progreso,
  DatosTarea,
} from '../services/api'

import Rutinas from './Rutinas'

import Horarios from './Horarios'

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
  const [filtroEstado, setFiltroEstado] = useState<
  'todas' | 'pendientes' | 'completadas'
>('todas')
  const [progreso, setProgreso] = useState<Progreso | null>(null)
  const [error, setError] = useState('')
  const [revision, setRevision] = useState(0)
  const [actualizando, setActualizando] = useState(false)

  const [mostrarFormulario, setMostrarFormulario] = useState(false)
  const [editando, setEditando] = useState<Tarea | null>(null)
  const [vistaRutinas, setVistaRutinas] = useState(false)
  const [vistaHorarios, setVistaHorarios] = useState(false)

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

  function recargarAgenda() {
    setProgreso(null)
    setError('')
    setRevision((valor) => valor + 1)
  }

  function abrirFormulario(tarea: Tarea | null) {
    setEditando(tarea)
    setMostrarFormulario(true)
    setError('')
  }

  function cerrarFormulario() {
    setMostrarFormulario(false)
    setEditando(null)
  }

  async function guardarTarea(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    setError('')

    const formulario = new FormData(evento.currentTarget)

    const datos: DatosTarea = {
      titulo: String(formulario.get('titulo')).trim(),
      descripcion: String(formulario.get('descripcion')).trim() || null,
      fecha: String(formulario.get('fechaTarea')),
      hora: String(formulario.get('hora')) || null,
      prioridad: formulario.get('prioridad') as Tarea['prioridad'],
    }

    if (!datos.titulo) {
      setError('El título de la tarea es obligatorio.')
      return
    }

    setActualizando(true)

    try {
      if (editando) {
        await editarTarea(token, editando.id, datos)
      } else {
        await crearTarea(token, datos)
      }

      cerrarFormulario()
      setFecha(datos.fecha)
      recargarAgenda()

    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'No se pudo guardar la tarea.'
      )
    } finally {
      setActualizando(false)
    }
  }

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

      recargarAgenda()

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

  async function manejarEliminar(tarea: Tarea) {
    const confirmar = window.confirm(
      `¿Deseas eliminar la tarea "${tarea.titulo}"?`
    )

    if (!confirmar) return

    setActualizando(true)
    setError('')

    try {
      await eliminarTarea(token, tarea.id)
      recargarAgenda()
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'No se pudo eliminar la tarea.'
      )
    } finally {
      setActualizando(false)
    }
  }

  const tareasFiltradas = tareas.filter((tarea) => {
  if (filtroEstado === 'pendientes') {
    return !tarea.completada
  }

  if (filtroEstado === 'completadas') {
    return tarea.completada
  }

  return true
})

  if (vistaHorarios) {
  return (
    <Horarios
      token={token}
      volver={() => {
        setVistaHorarios(false)
        recargarAgenda()
      }}
    />
  )
}

  if (vistaRutinas) {
  return (
    <Rutinas
      token={token}
      volver={() => {
        setVistaRutinas(false)
        recargarAgenda()
      }}
    />
  )
}

  return (
    <main className="dashboard">

      <header className="dashboard-header">
        <h1>MyRoutine</h1>

        <div className="task-actions">
          <button
            className="secondary-button"
            disabled={actualizando || mostrarFormulario}
            onClick={() => setVistaRutinas(true)}
          >
            Mis rutinas
          </button>

          <button
            className="secondary-button"
            disabled={actualizando || mostrarFormulario}
            onClick={() => setVistaHorarios(true)}
          >
            Mis horarios
          </button>

          <button
            onClick={cerrarSesion}
            disabled={actualizando}
          >
            Cerrar sesión
          </button>
        </div>
      </header>

      <h2>¡Bienvenido, {usuario.nombre}!</h2>

      <div className="agenda-controls">
        <label htmlFor="fecha">Fecha de la agenda</label>

        <input
          id="fecha"
          type="date"
          value={fecha}
          disabled={actualizando || mostrarFormulario}
          onChange={(e) => {
            if (e.target.value) {
              setFecha(e.target.value)
              setTareas([])
              recargarAgenda()
            }
          }}
        />

        <button
          disabled={actualizando || mostrarFormulario}
          onClick={recargarAgenda}
        >
          Actualizar
        </button>
      </div>

      {error && <p role="alert" className="error-message">{error}</p>}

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

            <div className="task-panel-header">
              <h2>Mi agenda</h2>

              <button
                disabled={actualizando || mostrarFormulario}
                onClick={() => abrirFormulario(null)}
              >
                + Nueva tarea
              </button>
            </div>

      <div className="agenda-controls">
        <button
          className={
            filtroEstado === 'todas' ? '' : 'secondary-button'
          }
          aria-pressed={filtroEstado === 'todas'}
          onClick={() => setFiltroEstado('todas')}
          disabled={actualizando || mostrarFormulario}
        >
          Todas
        </button>

        <button
          className={
            filtroEstado === 'pendientes' ? '' : 'secondary-button'
          }
          aria-pressed={filtroEstado === 'pendientes'}
          onClick={() => setFiltroEstado('pendientes')}
          disabled={actualizando || mostrarFormulario}
        >
          Pendientes
        </button>

        <button
          className={
            filtroEstado === 'completadas' ? '' : 'secondary-button'
          }
          aria-pressed={filtroEstado === 'completadas'}
          onClick={() => setFiltroEstado('completadas')}
          disabled={actualizando || mostrarFormulario}
        >
          Completadas
        </button>
      </div>

            {mostrarFormulario && (
              <form
                className="task-form"
                onSubmit={guardarTarea}
                key={editando?.id ?? 'nueva'}
              >
                <h3>
                  {editando ? 'Editar tarea' : 'Nueva tarea'}
                </h3>

                <fieldset disabled={actualizando}>

                  <label htmlFor="titulo">Título</label>
                  <input
                    id="titulo"
                    name="titulo"
                    defaultValue={editando?.titulo ?? ''}
                    maxLength={120}
                    required
                  />

                  <label htmlFor="descripcion">Descripción opcional</label>
                  <textarea
                    id="descripcion"
                    name="descripcion"
                    defaultValue={editando?.descripcion ?? ''}
                    maxLength={500}
                    rows={3}
                  />

                  <div className="task-form-grid">

                    <div>
                      <label htmlFor="fechaTarea">Fecha</label>
                      <input
                        id="fechaTarea"
                        name="fechaTarea"
                        type="date"
                        defaultValue={editando?.fecha ?? fecha}
                        required
                      />
                    </div>

                    <div>
                      <label htmlFor="hora">Hora opcional</label>
                      <input
                        id="hora"
                        name="hora"
                        type="time"
                        defaultValue={editando?.hora ?? ''}
                      />
                    </div>

                    <div>
                      <label htmlFor="prioridad">Prioridad</label>
                      <select
                        id="prioridad"
                        name="prioridad"
                        defaultValue={editando?.prioridad ?? 'MEDIA'}
                      >
                        <option value="BAJA">Baja</option>
                        <option value="MEDIA">Media</option>
                        <option value="ALTA">Alta</option>
                      </select>
                    </div>
                  </div>

                  <div className="task-actions">
                    <button type="submit">
                      {actualizando ? 'Guardando...' : 'Guardar tarea'}
                    </button>

                    <button
                      type="button"
                      className="secondary-button"
                      onClick={cerrarFormulario}
                    >
                      Cancelar
                    </button>
                  </div>
                </fieldset>
              </form>
            )}

            {tareasFiltradas.length === 0 && !mostrarFormulario && (
              <p>
                {tareas.length === 0
                  ? 'No hay tareas programadas para esta fecha.'
                  : 'No hay tareas que coincidan con el filtro seleccionado.'}
              </p>
            )}

            {tareasFiltradas.map((tarea) => (
              <article className="task-item" key={tarea.id}>
                <div>
                  <span>{tarea.hora || 'Sin hora'}</span>

                  <h3 className={tarea.completada ? 'task-done' : ''}>
                    <label className="task-check">
                      <input
                        type="checkbox"
                        checked={tarea.completada}
                        disabled={actualizando || mostrarFormulario}
                        onChange={() => manejarEstado(tarea)}
                      />
                      {tarea.titulo}
                    </label>
                  </h3>

                  {tarea.descripcion && <p>{tarea.descripcion}</p>}

                  <p>Prioridad: {tarea.prioridad}</p>

                  {tarea.tipo === 'RUTINA' && <p>Tarea recurrente</p>}
                </div>

                <div className="task-actions">
                  <span className={
                    tarea.completada
                      ? 'status completed'
                      : 'status pending'
                  }>
                    {tarea.completada ? 'Completada' : 'Pendiente'}
                  </span>

                  {tarea.tipo === 'PUNTUAL' && (
                    <>
                      <button
                        className="secondary-button"
                        disabled={actualizando || mostrarFormulario}
                        onClick={() => abrirFormulario(tarea)}
                      >
                        Editar
                      </button>

                      <button
                        className="danger-button"
                        disabled={actualizando || mostrarFormulario}
                        onClick={() => manejarEliminar(tarea)}
                      >
                        Eliminar
                      </button>
                    </>
                  )}
                </div>
              </article>
            ))}
          </section>
        </>
      )}
    </main>
  )
}

export default Dashboard