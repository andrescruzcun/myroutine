# Base de datos

Motor PostgreSQL. El esquema se versiona con las migraciones de Prisma ([`backend/prisma/migrations`](../backend/prisma/migrations)) y se entrega también como scripts SQL equivalentes. El modelo se describe en el [diagrama entidad-relación](../docs/diagramas/modelo-er.md).

| Script | Propósito |
|---|---|
| [`scripts/01-crear-bd.sql`](scripts/01-crear-bd.sql) | Creación del usuario `myroutine` y de la base de datos `myroutine` |
| [`scripts/02-esquema.sql`](scripts/02-esquema.sql) | Tipos `Prioridad` y `DiaSemana`; tablas `usuarios`, `tareas`, `rutinas`, `cumplimientos` y `horarios` con sus índices y claves foráneas |
| [`scripts/03-datos-prueba.sql`](scripts/03-datos-prueba.sql) | Datos de demostración: un usuario, tareas del día, una rutina y bloques de horario |

## Tablas

| Tabla | Contenido |
|---|---|
| `usuarios` | Cuentas de usuario; el correo es único y la contraseña se almacena como hash bcrypt |
| `tareas` | Tareas puntuales (con fecha) y tareas de rutina (sin fecha, con `rutina_id`) |
| `rutinas` | Rutinas con los días de la semana en que se repiten |
| `cumplimientos` | Cumplimiento de una tarea de rutina en una fecha (único por tarea y fecha) |
| `horarios` | Bloques de horario semanales |

## Creación de la base de datos

```bash
# Linux
sudo -u postgres psql -f scripts/01-crear-bd.sql

# Windows
psql -U postgres -f scripts/01-crear-bd.sql
```

Con Docker no es necesario este paso: `docker compose up -d` (desde la raíz del repositorio) crea el usuario y la base de datos.

## Creación del esquema

Dos vías equivalentes:

- **Migraciones de Prisma** (recomendada): `npm run db:migrate` desde `backend/`.
- **Script SQL:**
  ```bash
  psql -h localhost -U myroutine -d myroutine -f scripts/02-esquema.sql
  ```

## Datos de demostración

- **Con Prisma:** `npm run db:seed` desde `backend/`.
- **Script SQL:**
  ```bash
  psql -h localhost -U myroutine -d myroutine -f scripts/03-datos-prueba.sql
  ```

| Usuario de demostración | Valor |
|---|---|
| Correo | `demo@myroutine.com` |
| Contraseña | `MyRoutine2026` |

Ambas vías reemplazan al usuario de demostración si ya existe y generan tareas para la fecha actual.
