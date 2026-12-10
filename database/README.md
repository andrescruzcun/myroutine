# Base de datos

PostgreSQL. Los scripts SQL se entregan aquí además de las migraciones de Prisma (`backend/prisma`).

| Script | Propósito |
|---|---|
| `scripts/01-crear-bd.sql` | Crear la base de datos y el usuario |
| `scripts/02-esquema.sql` | Tablas (se puede generar con `npx prisma migrate diff`) |
| `scripts/03-datos-prueba.sql` | Datos de ejemplo para la demo |

## Crear la base

```bash
psql -U postgres -f scripts/01-crear-bd.sql
```
