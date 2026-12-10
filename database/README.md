# Base de datos

Motor PostgreSQL. El esquema se versiona con las migraciones de Prisma (`backend/prisma`) y se entrega también como scripts SQL equivalentes.

| Script | Propósito |
|---|---|
| `scripts/01-crear-bd.sql` | Creación del usuario `myroutine` y de la base de datos `myroutine` |
| `scripts/02-esquema.sql` | Creación del tipo `Prioridad` y de las tablas `Usuario`, `Rutina`, `Tarea` y `Horario` |
| `scripts/03-datos-prueba.sql` | Datos de demostración: un usuario, una rutina, tareas y horarios |

## Creación de la base de datos

```bash
psql -U postgres -f scripts/01-crear-bd.sql
```

## Creación del esquema

El esquema se crea por una de dos vías equivalentes:

- **Migraciones de Prisma** (entorno de desarrollo): `npx prisma migrate dev` desde `backend/`.
- **Script SQL:**
  ```bash
  psql -U myroutine -d myroutine -f scripts/02-esquema.sql
  ```

## Datos de prueba

```bash
psql -U myroutine -d myroutine -f scripts/03-datos-prueba.sql
```

| Usuario de demostración | Valor |
|---|---|
| Correo | `demo@myroutine.com` |
| Contraseña | `MyRoutine2026` |

La contraseña se almacena como hash bcrypt (costo 10), igual que las cuentas creadas desde la aplicación.
