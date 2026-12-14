# Modelo entidad-relación

Vista lógica (datos). Describe las tablas de PostgreSQL generadas a partir de [schema.prisma](../../backend/prisma/schema.prisma), con sus claves primarias, claves foráneas y cardinalidades. El script equivalente está en [02-esquema.sql](../../database/scripts/02-esquema.sql).

```mermaid
erDiagram
    usuarios ||--o{ tareas : "registra"
    usuarios ||--o{ rutinas : "define"
    usuarios ||--o{ horarios : "organiza"
    rutinas |o--o{ tareas : "agrupa"
    tareas ||--o{ cumplimientos : "registra"

    usuarios {
        serial id PK
        varchar nombre "100"
        varchar correo UK "150"
        varchar contrasena "hash bcrypt"
        timestamp creado_en
        timestamp actualizado_en
    }

    tareas {
        serial id PK
        varchar titulo "120"
        varchar descripcion "500, opcional"
        date fecha "opcional; nula en tareas de rutina"
        varchar hora "HH:mm, opcional"
        Prioridad prioridad "BAJA, MEDIA, ALTA; por defecto MEDIA"
        boolean completada "tareas puntuales; por defecto false"
        timestamp creado_en
        timestamp actualizado_en
        int usuario_id FK
        int rutina_id FK "opcional"
    }

    rutinas {
        serial id PK
        varchar nombre "100"
        DiaSemana_array dias "LUNES a DOMINGO"
        timestamp creado_en
        timestamp actualizado_en
        int usuario_id FK
    }

    cumplimientos {
        serial id PK
        date fecha "UK junto con tarea_id"
        timestamp completado_en
        int tarea_id FK
    }

    horarios {
        serial id PK
        DiaSemana dia
        varchar hora_inicio "HH:mm"
        varchar hora_fin "HH:mm, posterior al inicio"
        varchar actividad "120"
        timestamp creado_en
        timestamp actualizado_en
        int usuario_id FK
    }
```

| Restricción | Descripción |
|---|---|
| `usuarios.correo` único | Impide registrar dos cuentas con el mismo correo. |
| `cumplimientos (tarea_id, fecha)` único | Una tarea de rutina tiene como máximo un registro de cumplimiento por fecha. |
| Eliminación en cascada | Al eliminar un usuario se eliminan sus tareas, rutinas y horarios; al eliminar una rutina, sus tareas; al eliminar una tarea, sus cumplimientos. |
| Índices | `tareas (usuario_id, fecha)`, `tareas (rutina_id)`, `rutinas (usuario_id)`, `horarios (usuario_id, dia)`. |
