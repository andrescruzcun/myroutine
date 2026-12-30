import { ipcRenderer } from 'electron'

// La interfaz web no informa de la sesión: se deduce de si muestra el formulario de acceso (RF-02)
window.addEventListener('DOMContentLoaded', () => {
  let habiaFormulario = false
  const revisar = () => {
    const hayFormulario = document.getElementById('contrasena') !== null
    if (hayFormulario === habiaFormulario) return
    ipcRenderer.send(hayFormulario ? 'sesion-cerrada' : 'sesion-iniciada')
    habiaFormulario = hayFormulario
  }
  new MutationObserver(revisar).observe(document.body, { childList: true, subtree: true })
  revisar()
})
