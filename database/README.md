# Base de datos

Motor PostgreSQL. El esquema se versiona con las migraciones de Prisma (`backend/prisma`) y se entrega también como scripts SQL.

| Script | Propósito |
|---|---|
| `scripts/01-crear-bd.sql` | Creación de la base de datos y del usuario |
| `scripts/02-esquema.sql` | Creación de tablas, generado a partir del esquema de Prisma |
| `scripts/03-datos-prueba.sql` | Datos de ejemplo |

## Creación de la base de datos

```bash
psql -U postgres -f scripts/01-crear-bd.sql
```
