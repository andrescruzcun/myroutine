# Modelo entidad-relación

Vista lógica (datos). Describe las tablas de PostgreSQL generadas a partir de [schema.prisma](../../backend/prisma/schema.prisma), con sus claves primarias, claves foráneas y cardinalidades.

```mermaid
erDiagram
    USUARIO ||--o{ TAREA : "registra"
    USUARIO ||--o{ RUTINA : "define"
    USUARIO ||--o{ HORARIO : "organiza"
    RUTINA |o--o{ TAREA : "agrupa"

    USUARIO {
        int id PK
        string nombre
        string correo UK
        string contrasena
        datetime creadoEn
    }

    TAREA {
        int id PK
        string titulo
        string descripcion "opcional"
        date fecha
        string hora "HH:mm, opcional"
        Prioridad prioridad "BAJA, MEDIA o ALTA; por defecto MEDIA"
        boolean completada "por defecto: false"
        int usuarioId FK
        int rutinaId FK "opcional"
    }

    RUTINA {
        int id PK
        string nombre
        string dias "arreglo de días de la semana"
        int usuarioId FK
    }

    HORARIO {
        int id PK
        string dia
        string horaInicio
        string horaFin
        string actividad
        int usuarioId FK
    }
```
