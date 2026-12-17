import { useState } from 'react'
import type { FormEvent } from 'react'
import { iniciarSesion, obtenerPerfil } from './services/api'
import type { Usuario } from './services/api'
import './App.css'
import Dashboard from './pages/Dashboard'

function App() {
  const [correo, setCorreo] = useState('')
  const [contrasena, setContrasena] = useState('')
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)

  const [sesion, setSesion] = useState<{
    token: string
    usuario: Usuario
  } | null>(null)

  async function manejarLogin(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    setError('')
    setCargando(true)

    try {
      const { token } = await iniciarSesion(correo, contrasena)
      const usuario = await obtenerPerfil(token)

      setSesion({ token, usuario })
      setContrasena('')
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'No se pudo iniciar sesión.'
      )
    } finally {
      setCargando(false)
    }
  }

  function cerrarSesion() {
    setSesion(null)
    setCorreo('')
    setContrasena('')
    setError('')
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
        <h2>Iniciar sesión</h2>

        <form onSubmit={manejarLogin}>
          <label htmlFor="correo">Correo electrónico</label>
          <input
            id="correo"
            type="email"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            autoComplete="email"
            required
          />

          <label htmlFor="contrasena">Contraseña</label>
          <input
            id="contrasena"
            type="password"
            value={contrasena}
            onChange={(e) => setContrasena(e.target.value)}
            autoComplete="current-password"
            required
          />

          {error && <p role="alert">{error}</p>}

          <button type="submit" disabled={cargando}>
            {cargando ? 'Iniciando sesión...' : 'Iniciar sesión'}
          </button>
        </form>
      </section>
    </main>
  )
}

export default App