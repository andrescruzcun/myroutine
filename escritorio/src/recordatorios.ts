export interface Tarea {
  id: number
  titulo: string
  fecha: string | null
  hora: string | null
  completada: boolean
}

export const ANTICIPACION_MS = 15 * 60 * 1000

export function fechaLocal(d: Date): string {
  const dos = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`
}

/** Clave única: si cambia la fecha o la hora de la tarea, se vuelve a avisar. */
export const clave = (t: Tarea) => `${t.id}|${t.fecha}|${t.hora}`

/** Tareas pendientes con hora que empiezan dentro de los próximos 15 minutos. */
export function porAvisar(tareas: Tarea[], ahora: Date, avisadas: Set<string>): Tarea[] {
  return tareas.filter((t) => {
    if (t.completada || !t.fecha || !t.hora || avisadas.has(clave(t))) return false
    const falta = new Date(`${t.fecha}T${t.hora}:00`).getTime() - ahora.getTime()
    return falta > 0 && falta <= ANTICIPACION_MS
  })
}
