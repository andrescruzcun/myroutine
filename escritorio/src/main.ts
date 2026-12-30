import { app, BrowserWindow, ipcMain, Menu, Notification, session, Tray } from 'electron'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { clave, fechaLocal, porAvisar, Tarea } from './recordatorios'
import { Sesion } from './sesion'

const raiz = path.join(__dirname, '..')
const icono = path.join(raiz, 'assets', 'icono.png')

let ventana: BrowserWindow | null = null
let bandeja: Tray | null = null
let saliendo = false
const sesion = new Sesion()
const avisadas = new Set<string>()

function mostrar() {
  ventana?.show()
  ventana?.focus()
}

function crearVentana() {
  ventana = new BrowserWindow({
    width: 1100,
    height: 750,
    icon: icono,
    autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), sandbox: true },
  })
  ventana.loadFile(path.join(raiz, 'renderer', 'index.html'))
  ventana.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
  ventana.webContents.on('will-navigate', (e) => e.preventDefault())
  // Al cerrar, la app queda en la bandeja para seguir enviando recordatorios
  ventana.on('close', (e) => {
    if (saliendo) return
    e.preventDefault()
    ventana?.hide()
  })
}

/** Vuelve al inicio de sesión, también si la ventana está cerrada, e informa que no habrá más recordatorios. */
function sesionVencida(token: string) {
  if (sesion.token !== token) return
  sesion.cerrar()
  avisadas.clear()
  // La interfaz guarda el token en memoria: al recargarla muestra el formulario de acceso
  ventana?.webContents.reload()
  const aviso = new Notification({
    title: 'MyRoutine',
    body: 'Tu sesión venció. Inicia sesión para seguir recibiendo recordatorios.',
    icon: icono,
  })
  aviso.on('click', mostrar)
  aviso.show()
}

async function revisarRecordatorios(apiUrl: string) {
  const actual = sesion.token
  if (!actual) return
  const ahora = new Date()
  // Incluye mañana para las tareas entre las 00:00 y las 00:15
  const fechas = new Set([fechaLocal(ahora), fechaLocal(new Date(ahora.getTime() + 15 * 60 * 1000))])
  try {
    for (const fecha of fechas) {
      const r = await fetch(`${apiUrl}/tareas?fecha=${fecha}`, {
        headers: { Authorization: `Bearer ${actual}` },
      })
      if (r.status === 401) return sesionVencida(actual)
      if (!r.ok) return
      const tareas = (await r.json()) as Tarea[]
      // La sesión pudo cerrarse mientras llegaba la respuesta
      if (sesion.token !== actual) return
      for (const t of porAvisar(tareas, new Date(), avisadas)) {
        avisadas.add(clave(t))
        const aviso = new Notification({ title: 'MyRoutine', body: `${t.titulo} a las ${t.hora}`, icon: icono })
        aviso.on('click', mostrar)
        aviso.show()
      }
    }
  } catch {
    // Sin conexión o API dormida: se reintenta en el siguiente ciclo
  }
}

if (!app.requestSingleInstanceLock()) {
  app.quit()
} else {
  app.on('second-instance', mostrar)
  app.on('before-quit', () => (saliendo = true))
  // Windows solo muestra avisos de un identificador registrado: el del instalador o, en desarrollo, el ejecutable
  app.setAppUserModelId(app.isPackaged ? 'com.myroutine.escritorio' : process.execPath)

  app.whenReady().then(() => {
    const { apiUrl } = JSON.parse(readFileSync(path.join(raiz, 'renderer', 'config.json'), 'utf8'))

    // Toma el token de la consulta del perfil, que la interfaz web solo hace al iniciar sesión
    session.defaultSession.webRequest.onBeforeSendHeaders({ urls: ['<all_urls>'] }, (d, continuar) => {
      const auth = d.requestHeaders['Authorization']
      if (d.webContentsId && d.url === `${apiUrl}/usuarios/me` && auth?.startsWith('Bearer ')) {
        sesion.recibirToken(auth.slice(7))
      }
      continuar({ requestHeaders: d.requestHeaders })
    })
    ipcMain.on('sesion-iniciada', () => {
      sesion.iniciar()
      revisarRecordatorios(apiUrl)
    })
    ipcMain.on('sesion-cerrada', () => {
      sesion.cerrar()
      avisadas.clear()
    })

    crearVentana()
    bandeja = new Tray(icono)
    bandeja.setToolTip('MyRoutine')
    bandeja.setContextMenu(
      Menu.buildFromTemplate([
        { label: 'Abrir MyRoutine', click: mostrar },
        { label: 'Salir', click: () => app.quit() },
      ]),
    )
    bandeja.on('click', mostrar)
    setInterval(() => revisarRecordatorios(apiUrl), 30_000)
  })
}
