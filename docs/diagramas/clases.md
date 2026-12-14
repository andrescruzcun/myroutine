# Diagrama de clases

Vista lógica del modelo 4+1. Representa las entidades del dominio, sus atributos y las relaciones entre ellas, en correspondencia con el modelo de datos de [schema.prisma](../../backend/prisma/schema.prisma).

Una tarea es **puntual** cuando tiene fecha propia y no pertenece a una rutina, y es **de rutina** cuando pertenece a una rutina: en ese caso no tiene fecha y su cumplimiento se registra por fecha en `Cumplimiento`.

```mermaid
classDiagram
    direction LR

    class Usuario {
        +Int id
        +String nombre
        +String correo
        +String contrasena
        +DateTime creadoEn
        +DateTime actualizadoEn
    }

    class Tarea {
        +Int id
        +String titulo
        +String descripcion
        +Date fecha
        +String hora
        +Prioridad prioridad
        +Boolean completada
        +DateTime creadoEn
        +DateTime actualizadoEn
    }

    class Rutina {
        +Int id
        +String nombre
        +DiaSemana[] dias
        +DateTime creadoEn
        +DateTime actualizadoEn
    }

    class Cumplimiento {
        +Int id
        +Date fecha
        +DateTime completadoEn
    }

    class Horario {
        +Int id
        +DiaSemana dia
        +String horaInicio
        +String horaFin
        +String actividad
        +DateTime creadoEn
        +DateTime actualizadoEn
    }

    class Prioridad {
        <<enumeration>>
        BAJA
        MEDIA
        ALTA
    }

    class DiaSemana {
        <<enumeration>>
        LUNES
        MARTES
        MIERCOLES
        JUEVES
        VIERNES
        SABADO
        DOMINGO
    }

    Usuario "1" --> "0..*" Tarea : registra
    Usuario "1" --> "0..*" Rutina : define
    Usuario "1" --> "0..*" Horario : organiza
    Rutina "0..1" *-- "0..*" Tarea : agrupa
    Tarea "1" *-- "0..*" Cumplimiento : registra por fecha
    Tarea ..> Prioridad
    Rutina ..> DiaSemana
    Horario ..> DiaSemana
```
