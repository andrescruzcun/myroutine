# Diagrama de secuencia: crear tarea

Vista de procesos del modelo 4+1. Describe el recorrido de la petición `POST /api/tareas` (CU-03) a través de las capas del backend, con la verificación del token, la validación de datos y el recordatorio local. Antes de `autenticar`, todas las rutas excepto las de salud pasan por el límite general de solicitudes por IP, que responde `429` si se excede.

```mermaid
sequenceDiagram
    autonumber
    actor U as Usuario registrado
    participant C as Cliente
    participant A as autenticar
    participant V as validar(crearTareaSchema)
    participant CT as tareaController
    participant S as tareaService
    participant RP as tareaRepository
    participant DB as PostgreSQL

    U->>C: Completa el formulario y confirma
    C->>A: POST /api/tareas { titulo, fecha, hora, prioridad }<br/>Authorization: Bearer token
    A->>A: jwt.verify(token)

    alt Token inválido o ausente
        A-->>C: 401 { error }
        C-->>U: Móvil: solicita iniciar sesión<br/>Web y escritorio: muestra el error
    else Token válido
        A->>V: req.usuarioId
        V->>V: Valida título, fecha, hora y prioridad

        alt Datos inválidos
            V-->>C: 400 { error, detalles }
            C-->>U: Muestra los mensajes de validación
        else Datos válidos
            V->>CT: res.locals.body
            CT->>S: crear(usuarioId, datos)
            S->>RP: crear({ ...datos, usuarioId })
            RP->>DB: INSERT INTO tareas (...)
            DB-->>RP: Registro creado
            RP-->>S: Tarea
            S-->>CT: Tarea (prioridad MEDIA por defecto)
            CT-->>C: 201 { Tarea }
            C-->>U: Muestra la tarea en la lista
            opt Tarea con hora
                alt Cliente móvil
                    C->>C: Reprograma las notificaciones locales de los próximos 7 días
                else Cliente de escritorio
                    C->>C: Incluye la tarea en la revisión periódica (cada 30 s)
                end
            end
        end
    end
```
