const test = require('node:test')
const assert = require('node:assert')
const { porAvisar, clave } = require('../dist/recordatorios.js')

const ahora = new Date('2027-01-02T10:00:00')
const tarea = (extra) => ({ id: 1, titulo: 'x', fecha: '2027-01-02', hora: '10:15', completada: false, ...extra })

test('avisa 15 minutos antes', () => assert.equal(porAvisar([tarea()], ahora, new Set()).length, 1))
test('no avisa antes de tiempo, sin hora, completada o repetida', () => {
  const casos = [tarea({ hora: '10:16' }), tarea({ hora: null }), tarea({ completada: true })]
  assert.equal(porAvisar(casos, ahora, new Set()).length, 0)
  assert.equal(porAvisar([tarea()], ahora, new Set([clave(tarea())])).length, 0)
})
test('no avisa de tareas que ya empezaron', () => {
  assert.equal(porAvisar([tarea({ hora: '10:00' }), tarea({ hora: '09:59' })], ahora, new Set()).length, 0)
})
test('avisa antes de medianoche de una tarea del día siguiente', () => {
  const noche = new Date('2027-01-02T23:50:00')
  assert.equal(porAvisar([tarea({ fecha: '2027-01-03', hora: '00:05' })], noche, new Set()).length, 1)
})
test('vuelve a avisar si cambia la hora de la tarea', () => {
  assert.equal(porAvisar([tarea({ hora: '10:10' })], ahora, new Set([clave(tarea())])).length, 1)
})
