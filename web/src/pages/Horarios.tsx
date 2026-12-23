import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'

import {
  obtenerHorarios,
  guardarBloqueHorario,
  eliminarBloqueHorario,
} from '../services/api'

import type {
  BloqueHorario,
  DatosBloqueHorario,
  DiaSemana,
} from '../services/api'

const dias: { valor: DiaSemana; nombre: string }[] = [
  { valor: 'LUNES', nombre: 'Lunes' },
  { valor: 'MARTES', nombre: 'Martes' },
  { valor: 'MIERCOLES', nombre: 'Miércoles' },
  { valor: 'JUEVES', nombre: 'Jueves' },
  { valor: 'VIERNES', nombre: 'Viernes' },
  { valor: 'SABADO', nombre: 'Sábado' },
  { valor: 'DOMINGO', nombre: 'Domingo' },
]

interface HorariosProps {
  token: string
  volver: () => void
}

function Horarios({ token, volver }: HorariosProps) {
  const [bloques, setBloques] = useState<BloqueHorario[]>([])
  const [editando, setEditando] = useState<BloqueHorario | null>(null)
  const [mostrarFormulario, setMostrarFormulario] = useState(false)
  const [cargando, setCargando] = useState(true)
  const [ocupado, setOcupado] = useState(false)
  const [error, setError] = useState('')
  const [revision, setRevision] = useState(0)

  useEffect(() => {
    let activo = true

    obtenerHorarios(token)
      .then((datos) => {
        if (activo) setBloques(datos)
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

  function recargar() {
    setError('')
    setCargando(true)
    setRevision((valor) => valor + 1)
  }

  function abrirFormulario(bloque: BloqueHorario | null) {
    setEditando(bloque)
    setMostrarFormulario(true)
    setError('')
  }

  function cerrarFormulario() {
    setEditando(null)
    setMostrarFormulario(false)
    setError('')
  }

  async function guardar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()

    const formulario = new FormData(evento.currentTarget)

    const datos: DatosBloqueHorario = {
      dia: formulario.get('dia') as DiaSemana,
      horaInicio: String(formulario.get('horaInicio')),
      horaFin: String(formulario.get('horaFin')),
      actividad: String(formulario.get('actividad')).trim(),
    }

    if (!datos.actividad) {
      setError('La actividad es obligatoria.')
      return
    }

    if (datos.horaFin <= datos.horaInicio) {
      setError('La hora final debe ser posterior a la inicial.')
      return
    }

    setOcupado(true)
    setError('')

    try {
      await guardarBloqueHorario(
        token,
        editando?.id ?? null,
        datos
      )

      cerrarFormulario()
      recargar()
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'No se pudo guardar el horario.'
      )
    } finally {
      setOcupado(false)
    }
  }

  async function eliminar(bloque: BloqueHorario) {
    if (!window.confirm(`¿Eliminar "${bloque.actividad}"?`)) {
      return
    }

    setOcupado(true)
    setError('')

    try {
      await eliminarBloqueHorario(token, bloque.id)
      recargar()
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'No se pudo eliminar el horario.'
      )
    } finally {
      setOcupado(false)
    }
  }

  const bloqueado = ocupado || cargando || mostrarFormulario

  return (
    <main className="dashboard">

      <header className="dashboard-header">
        <h1>MyRoutine</h1>

        <button onClick={volver} disabled={ocupado}>
          Volver a la agenda
        </button>
      </header>

      <div className="task-panel-header">
        <h2>Mi horario semanal</h2>

        <button
          disabled={bloqueado}
          onClick={() => abrirFormulario(null)}
        >
          + Nuevo bloque
        </button>
      </div>

      {error && (
        <p className="error-message" role="alert">
          {error}
        </p>
      )}

      {cargando && <p>Cargando horarios...</p>}

      {error && !mostrarFormulario && (
        <button disabled={ocupado || cargando} onClick={recargar}>
          Actualizar horarios
        </button>
      )}

      {mostrarFormulario && (
        <form
          className="task-form"
          onSubmit={guardar}
          key={editando?.id ?? 'nuevo'}
        >
          <h3>
            {editando ? 'Editar bloque' : 'Nuevo bloque de horario'}
          </h3>

          <fieldset disabled={ocupado}>

            <label htmlFor="actividad">Actividad</label>

            <input
              id="actividad"
              name="actividad"
              defaultValue={editando?.actividad ?? ''}
              maxLength={100}
              required
            />

            <label htmlFor="dia">Día de la semana</label>

            <select
              id="dia"
              name="dia"
              defaultValue={editando?.dia ?? 'LUNES'}
            >
              {dias.map((dia) => (
                <option key={dia.valor} value={dia.valor}>
                  {dia.nombre}
                </option>
              ))}
            </select>

            <div className="task-form-grid">

              <div>
                <label htmlFor="horaInicio">Hora de inicio</label>

                <input
                  id="horaInicio"
                  name="horaInicio"
                  type="time"
                  defaultValue={editando?.horaInicio.slice(0, 5) ?? ''}
                  required
                />
              </div>

              <div>
                <label htmlFor="horaFin">Hora de finalización</label>

                <input
                  id="horaFin"
                  name="horaFin"
                  type="time"
                  defaultValue={editando?.horaFin.slice(0, 5) ?? ''}
                  required
                />
              </div>

            </div>

            <div className="task-actions">
              <button type="submit">Guardar</button>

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

      {!cargando && dias.map((dia) => {
        const bloquesDia = bloques
          .filter((bloque) => bloque.dia === dia.valor)
          .sort((a, b) =>
            a.horaInicio.localeCompare(b.horaInicio)
          )

        return (
          <section
            className="task-panel routine-card"
            key={dia.valor}
          >
            <h2>{dia.nombre}</h2>

            {bloquesDia.length === 0 && (
              <p>Sin bloques programados.</p>
            )}

            {bloquesDia.map((bloque) => (
              <article className="task-item" key={bloque.id}>
                <div>
                  <span>
                    {bloque.horaInicio.slice(0, 5)}
                    {' - '}
                    {bloque.horaFin.slice(0, 5)}
                  </span>

                  <h3>{bloque.actividad}</h3>
                </div>

                <div className="task-actions">
                  <button
                    className="secondary-button"
                    disabled={bloqueado}
                    onClick={() => abrirFormulario(bloque)}
                  >
                    Editar
                  </button>

                  <button
                    className="danger-button"
                    disabled={bloqueado}
                    onClick={() => eliminar(bloque)}
                  >
                    Eliminar
                  </button>
                </div>
              </article>
            ))}
          </section>
        )
      })}

    </main>
  )
}

export default Horarios