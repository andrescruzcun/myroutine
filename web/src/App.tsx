import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import {
  alVencerSesion,
  iniciarSesion,
  obtenerPerfil,
  registrarUsuario,
} from './services/api'
import type { Usuario } from './services/api'
import Dashboard from './pages/Dashboard'
import './App.css'

function App() {
  const [nombre, setNombre] = useState('')
  const [correo, setCorreo] = useState('')
  const [contrasena, setContrasena] = useState('')
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [cargando, setCargando] = useState(false)
  const [modoRegistro, setModoRegistro] = useState(false)

  const [sesion, setSesion] = useState<{
    token: string
    usuario: Usuario
  } | null>(null)

  // Una sesión vencida vuelve al inicio de sesión; se ignoran respuestas tardías de una sesión anterior
  useEffect(() => {
    alVencerSesion((tokenVencido) => {
      if (sesion?.token !== tokenVencido) return

      setSesion(null)
      setContrasena('')
      setMensaje('')
      setModoRegistro(false)
      setError('Tu sesión venció. Inicia sesión nuevamente.')
    })
  }, [sesion])

  async function manejarFormulario(
    evento: FormEvent<HTMLFormElement>
  ) {
    evento.preventDefault()
    setError('')
    setMensaje('')
    setCargando(true)

    try {
      if (modoRegistro) {
        await registrarUsuario(nombre, correo, contrasena)

        setModoRegistro(false)
        setContrasena('')
        setNombre('')
        setMensaje('Cuenta creada correctamente. Inicia sesión.')
      } else {
        const { token } = await iniciarSesion(correo, contrasena)
        const usuario = await obtenerPerfil(token)

        setSesion({ token, usuario })
        setContrasena('')
      }
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'No se pudo completar la operación.'
      )
    } finally {
      setCargando(false)
    }
  }

  function cambiarModo() {
    setModoRegistro((valor) => !valor)
    setError('')
    setMensaje('')
    setContrasena('')
    setNombre('')
  }

  function cerrarSesion() {
    setSesion(null)
    setCorreo('')
    setContrasena('')
    setError('')
    setMensaje('')
    setModoRegistro(false)
  }

  if (sesion) {
    return (
      <Dashboard
        token={sesion.token}
        usuario={sesion.usuario}
        cerrarSesion={cerrarSesion}
      />
    )
  }

  return (
    <main className="login-container">
      <section className="login-card">
        <h1>MyRoutine</h1>

        <h2>
          {modoRegistro ? 'Crear cuenta' : 'Iniciar sesión'}
        </h2>

        <form onSubmit={manejarFormulario}>

          {modoRegistro && (
            <>
              <label htmlFor="nombre">Nombre completo</label>
              <input
                id="nombre"
                type="text"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                autoComplete="name"
                disabled={cargando}
                required
              />
            </>
          )}

          <label htmlFor="correo">Correo electrónico</label>
          <input
            id="correo"
            type="email"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            autoComplete="email"
            disabled={cargando}
            required
          />

          <label htmlFor="contrasena">Contraseña</label>
          <input
            id="contrasena"
            type="password"
            value={contrasena}
            onChange={(e) => setContrasena(e.target.value)}
            autoComplete={
              modoRegistro ? 'new-password' : 'current-password'
            }
            disabled={cargando}
            required
          />

          {error && <p role="alert">{error}</p>}

          {mensaje && (
            <p className="success-message" role="status">
              {mensaje}
            </p>
          )}

          <button type="submit" disabled={cargando}>
            {cargando
              ? 'Procesando...'
              : modoRegistro
                ? 'Crear cuenta'
                : 'Iniciar sesión'}
          </button>
        </form>

        <div className="auth-switch">
          <p>
            {modoRegistro
              ? '¿Ya tienes una cuenta?'
              : '¿No tienes una cuenta?'}
          </p>

          <button
            type="button"
            className="link-button"
            onClick={cambiarModo}
            disabled={cargando}
          >
            {modoRegistro ? 'Iniciar sesión' : 'Regístrate'}
          </button>
        </div>
      </section>
    </main>
  )
}

export default App