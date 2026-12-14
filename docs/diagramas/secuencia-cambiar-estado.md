# Diagrama de secuencia: cambiar estado de una tarea

Vista de procesos del modelo 4+1. Describe la petición `PATCH /api/tareas/:id/estado` (CU-05), que marca una tarea como completada o pendiente. En las tareas puntuales el estado se guarda en la tarea; en las tareas de rutina se registra por fecha en la tabla `cumplimientos`.

```mermaid
sequenceDiagram
    autonumber
    actor U as Usuario registrado
    participant C as Cliente
    participant CT as tareaController
    participant S as tareaService
    participant RP as tareaRepository
    participant DB as PostgreSQL

    U->>C: Marca o desmarca la tarea
    C->>CT: PATCH /api/tareas/:id/estado { completada, fecha? }<br/>(token y datos ya validados por los middlewares)
    CT->>S: cambiarEstado(id, usuarioId, datos)
    S->>RP: buscarDelUsuario(id, usuarioId)
    RP->>DB: SELECT tarea y rutina
    DB-->>RP: Tarea
    RP-->>S: Tarea

    alt La tarea no existe o es de otro usuario
        S-->>CT: HttpError 404
        CT-->>C: 404 { error }
    else Tarea puntual
        S->>RP: actualizar(id, { completada })
        RP->>DB: UPDATE tareas SET completada
        S-->>CT: Tarea
        CT-->>C: 200 { Tarea }
    else Tarea de rutina
        S->>S: fecha = datos.fecha o fecha actual
        alt La rutina no se repite ese día
            S-->>CT: HttpError 400
            CT-->>C: 400 { error }
        else Día válido y completada = true
            S->>RP: registrarCumplimiento(id, fecha)
            RP->>DB: INSERT INTO cumplimientos ... ON CONFLICT
            S-->>CT: Tarea en la fecha
            CT-->>C: 200 { Tarea }
        else Día válido y completada = false
            S->>RP: eliminarCumplimiento(id, fecha)
            RP->>DB: DELETE FROM cumplimientos
            S-->>CT: Tarea en la fecha
            CT-->>C: 200 { Tarea }
        end
    end

    C-->>U: Actualiza la lista y el progreso del día
```
