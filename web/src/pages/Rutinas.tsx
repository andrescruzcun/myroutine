import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'

import {
  obtenerRutinas,
  guardarRutina,
  eliminarRutina,
  agregarActividad,
  editarTarea,
  eliminarTarea,
} from '../services/api'

import type {
  Rutina,
  DiaSemana,
  ActividadRutina,
  DatosActividad,
  Tarea,
} from '../services/api'

const diasSemana: DiaSemana[] = [
  'LUNES',
  'MARTES',
  'MIERCOLES',
  'JUEVES',
  'VIERNES',
  'SABADO',
  'DOMINGO',
]

interface RutinasProps {
  token: string
  volver: () => void
}

type Editor =
  | { tipo: 'rutina'; rutina: Rutina | null }
  | {
      tipo: 'actividad'
      rutina: Rutina
      actividad: ActividadRutina | null
    }

function Rutinas({ token, volver }: RutinasProps) {
  const [rutinas, setRutinas] = useState<Rutina[]>([])
  const [editor, setEditor] = useState<Editor | null>(null)
  const [error, setError] = useState('')
  const [ocupado, setOcupado] = useState(false)
  const [cargando, setCargando] = useState(true)
  const [revision, setRevision] = useState(0)

  useEffect(() => {
    let activo = true

    obtenerRutinas(token)
      .then((datos) => {
        if (activo) setRutinas(datos)
      })
      .catch((error: Error) => {
        if (activo) setError(error.message)
      })
      .finally(() => {
        if (activo) setCargando(false)
      })

    return () => {
      activo = false
    }
  }, [token, revision])

  async function ejecutar(operacion: () => Promise<unknown>) {
    setOcupado(true)
    setError('')

    try {
      await operacion()
      setEditor(null)
      setCargando(true)
      setRevision((valor) => valor + 1)
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'No se pudo completar la operación.'
      )
    } finally {
      setOcupado(false)
    }
  }

  async function manejarGuardar(
    evento: FormEvent<HTMLFormElement>
  ) {
    evento.preventDefault()

    if (!editor) return

    const formulario = new FormData(evento.currentTarget)

    if (editor.tipo === 'rutina') {
      const nombre = String(formulario.get('nombre')).trim()
      const dias = formulario.getAll('dias') as DiaSemana[]

      if (!nombre || dias.length === 0) {
        setError('Indica un nombre y selecciona al menos un día.')
        return
      }

      await ejecutar(() =>
        guardarRutina(token, editor.rutina?.id ?? null, {
          nombre,
          dias,
        })
      )
    } else {
      const datos: DatosActividad = {
        titulo: String(formulario.get('titulo')).trim(),
        descripcion:
          String(formulario.get('descripcion')).trim() || null,
        hora: String(formulario.get('hora')) || null,
        prioridad:
          formulario.get('prioridad') as Tarea['prioridad'],
      }

      if (!datos.titulo) {
        setError('El título es obligatorio.')
        return
      }

      await ejecutar(() =>
        editor.actividad
          ? editarTarea(token, editor.actividad.id, datos)
          : agregarActividad(token, editor.rutina.id, datos)
      )
    }
  }

  const bloqueado = ocupado || cargando || editor !== null

  return (
    <main className="dashboard">

      <header className="dashboard-header">
        <h1>MyRoutine</h1>
        <button onClick={volver} disabled={ocupado}>
          Volver a la agenda
        </button>
      </header>

      <div className="task-panel-header">
        <h2>Mis rutinas</h2>

        <button
          disabled={bloqueado}
          onClick={() => {
            setError('')
            setEditor({ tipo: 'rutina', rutina: null })
          }}
        >
          + Nueva rutina
        </button>
      </div>

      {error && (
        <p className="error-message" role="alert">{error}</p>
      )}

      {cargando && <p>Cargando rutinas...</p>}

      {editor && (
        <form className="task-form" onSubmit={manejarGuardar}>
          <fieldset disabled={ocupado}>

            {editor.tipo === 'rutina' ? (
              <>
                <h3>
                  {editor.rutina ? 'Editar rutina' : 'Nueva rutina'}
                </h3>

                <label htmlFor="nombreRutina">Nombre</label>
                <input
                  id="nombreRutina"
                  name="nombre"
                  defaultValue={editor.rutina?.nombre ?? ''}
                  maxLength={100}
                  required
                />

                <p>Días de repetición</p>

                <div className="routine-days">
                  {diasSemana.map((dia) => (
                    <label key={dia}>
                      <input
                        type="checkbox"
                        name="dias"
                        value={dia}
                        defaultChecked={
                          editor.rutina?.dias.includes(dia) ?? false
                        }
                      />
                      {dia.toLowerCase()}
                    </label>
                  ))}
                </div>
              </>
            ) : (
              <>
                <h3>
                  {editor.actividad
                    ? 'Editar actividad'
                    : 'Agregar actividad'}
                </h3>

                <p>{editor.rutina.nombre}</p>

                <label htmlFor="tituloActividad">Título</label>
                <input
                  id="tituloActividad"
                  name="titulo"
                  defaultValue={editor.actividad?.titulo ?? ''}
                  maxLength={120}
                  required
                />

                <label htmlFor="descripcionActividad">
                  Descripción opcional
                </label>
                <textarea
                  id="descripcionActividad"
                  name="descripcion"
                  defaultValue={editor.actividad?.descripcion ?? ''}
                  maxLength={500}
                  rows={3}
                />

                <label htmlFor="horaActividad">Hora opcional</label>
                <input
                  id="horaActividad"
                  type="time"
                  name="hora"
                  defaultValue={editor.actividad?.hora ?? ''}
                />

                <label htmlFor="prioridadActividad">Prioridad</label>
                <select
                  id="prioridadActividad"
                  name="prioridad"
                  defaultValue={editor.actividad?.prioridad ?? 'MEDIA'}
                >
                  <option value="BAJA">Baja</option>
                  <option value="MEDIA">Media</option>
                  <option value="ALTA">Alta</option>
                </select>
              </>
            )}

            <div className="task-actions">
              <button type="submit">Guardar</button>

              <button
                type="button"
                className="secondary-button"
                onClick={() => {
                  setEditor(null)
                  setError('')
                }}
              >
                Cancelar
              </button>
            </div>
          </fieldset>
        </form>
      )}

      {!cargando && !error && rutinas.length === 0 && !editor && (
        <p>Todavía no tienes rutinas programadas.</p>
      )}

      {rutinas.map((rutina) => (
        <section className="task-panel routine-card" key={rutina.id}>

          <div className="task-panel-header">
            <h2>{rutina.nombre}</h2>

            <div className="task-actions">
              <button
                className="secondary-button"
                disabled={bloqueado}
                onClick={() => setEditor({
                  tipo: 'rutina',
                  rutina,
                })}
              >
                Editar
              </button>

              <button
                className="danger-button"
                disabled={bloqueado}
                onClick={() => {
                  if (window.confirm(
                    `¿Eliminar "${rutina.nombre}" y todas sus actividades?`
                  )) {
                    ejecutar(() =>
                      eliminarRutina(token, rutina.id)
                    )
                  }
                }}
              >
                Eliminar
              </button>
            </div>
          </div>

          <div className="routine-day-list">
            {rutina.dias.map((dia) => (
              <span key={dia}>{dia.toLowerCase()}</span>
            ))}
          </div>

          {rutina.tareas.length === 0 && (
            <p>Sin actividades programadas.</p>
          )}

          {rutina.tareas.map((actividad) => (
            <article className="task-item" key={actividad.id}>
              <div>
                <span>{actividad.hora || 'Sin hora'}</span>
                <h3>{actividad.titulo}</h3>
                <p>Prioridad: {actividad.prioridad}</p>
              </div>

              <div className="task-actions">
                <button
                  className="secondary-button"
                  disabled={bloqueado}
                  onClick={() => setEditor({
                    tipo: 'actividad',
                    rutina,
                    actividad,
                  })}
                >
                  Editar
                </button>

                <button
                  className="danger-button"
                  disabled={bloqueado}
                  onClick={() => {
                    if (window.confirm(
                      '¿Eliminar esta actividad recurrente?'
                    )) {
                      ejecutar(() =>
                        eliminarTarea(token, actividad.id)
                      )
                    }
                  }}
                >
                  Eliminar
                </button>
              </div>
            </article>
          ))}

          <button
            className="add-activity-button"
            disabled={bloqueado}
            onClick={() => setEditor({
              tipo: 'actividad',
              rutina,
              actividad: null,
            })}
          >
            + Agregar actividad
          </button>
        </section>
      ))}
    </main>
  )
}

export default Rutinas