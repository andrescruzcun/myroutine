# Diagrama de clases

Vista lógica del modelo 4+1. Representa las entidades del dominio, sus atributos y las relaciones entre ellas, en correspondencia con el modelo de datos de [schema.prisma](../../backend/prisma/schema.prisma).

```mermaid
classDiagram
    direction LR

    class Usuario {
        +Int id
        +String nombre
        +String correo
        +String contrasena
        +DateTime creadoEn
    }

    class Tarea {
        +Int id
        +String titulo
        +String descripcion
        +Date fecha
        +String hora
        +Prioridad prioridad
        +Boolean completada
        +completar()
    }

    class Prioridad {
        <<enumeration>>
        BAJA
        MEDIA
        ALTA
    }

    class Rutina {
        +Int id
        +String nombre
        +String[] dias
    }

    class Horario {
        +Int id
        +String dia
        +String horaInicio
        +String horaFin
        +String actividad
    }

    Usuario "1" --> "0..*" Tarea : registra
    Usuario "1" --> "0..*" Rutina : define
    Usuario "1" --> "0..*" Horario : organiza
    Rutina "0..1" o-- "0..*" Tarea : agrupa
    Tarea ..> Prioridad
```
