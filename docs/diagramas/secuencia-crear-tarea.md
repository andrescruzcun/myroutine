# Diagrama de secuencia: crear tarea

Vista de procesos del modelo 4+1. Describe el recorrido de la petición `POST /api/tareas` (CU-03), con validación del token JWT en el middleware y el flujo de datos inválidos.

```mermaid
sequenceDiagram
    autonumber
    actor U as Usuario registrado
    participant C as Cliente
    participant M as authMiddleware
    participant R as tareaRoutes
    participant CT as TareaController
    participant S as TareaService
    participant RP as TareaRepository
    participant DB as PostgreSQL

    U->>C: Completa el formulario y confirma
    C->>M: POST /api/tareas { titulo, fecha, hora, prioridad }<br/>Authorization: Bearer token
    M->>M: jwt.verify(token)

    alt Token inválido o ausente
        M-->>C: 401 Unauthorized { error }
        C-->>U: Solicita iniciar sesión
    else Token válido
        M->>R: req.usuarioId
        R->>CT: crear(req, res)
        CT->>S: crearTarea(usuarioId, datos)
        S->>S: Valida campos obligatorios

        alt Datos válidos
            S->>RP: crear(tarea)
            RP->>DB: INSERT INTO "Tarea" (...)
            DB-->>RP: Registro creado
            RP-->>S: Tarea
            S-->>CT: Tarea
            CT-->>C: 201 Created { Tarea }
            C-->>U: Muestra la tarea en la lista
            opt Cliente de escritorio o móvil y tarea con hora
                C->>C: Programa notificación local 15 min antes
            end
        else Faltan datos obligatorios
            S-->>CT: Error de validación
            CT-->>C: 400 Bad Request { error }
            C-->>U: Muestra mensaje de validación
        end
    end
```
