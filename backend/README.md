# Backend · API REST

API REST de MyRoutine construida con Node.js, Express 5, TypeScript y Prisma 7 sobre PostgreSQL. Atiende a los clientes web, de escritorio y móvil.

## Tecnologías

| Componente | Tecnología |
|---|---|
| Entorno de ejecución | Node.js 20 o superior |
| Framework HTTP | Express 5 |
| Lenguaje | TypeScript |
| Acceso a datos | Prisma ORM 7 con el adaptador `@prisma/adapter-pg` |
| Base de datos | PostgreSQL 15 o superior |
| Validación | Zod |
| Autenticación | JSON Web Tokens (`jsonwebtoken`) y contraseñas con bcrypt (`bcryptjs`) |
| Seguridad HTTP | Helmet, CORS y límites de solicitudes (`express-rate-limit`) |
| Pruebas | Vitest y Supertest |

## Estructura

```
backend/
├── prisma/
│   ├── schema.prisma      Modelo de datos
│   ├── migrations/        Migraciones versionadas
│   └── seed.ts            Datos de demostración
├── src/
│   ├── config/            Variables de entorno y cliente de Prisma
│   ├── routes/            Definición de endpoints          ┐
│   ├── controllers/       Traducción HTTP ↔ servicio      ┘ Presentación
│   ├── services/          Reglas de negocio                  Negocio
│   ├── repositories/      Consultas a la base de datos       Acceso a datos
│   ├── middlewares/       Autenticación, validación, límites y errores
│   ├── schemas/           Esquemas de validación (Zod)
│   ├── utils/             Utilidades (fechas, errores HTTP)
│   ├── app.ts             Configuración de Express
│   └── index.ts           Punto de entrada del servidor
├── tests/                 Pruebas de integración de la API
├── prisma.config.ts       Configuración de Prisma
└── .env.example           Plantilla de variables de entorno
```

## Ejecución local

```bash
cd backend
npm install
cp .env.example .env        # ajustar DATABASE_URL y JWT_SECRET
npm run db:migrate          # crea las tablas
npm run db:seed             # carga el usuario de demostración
npm run dev                 # inicia la API con recarga automática
```

La API queda disponible en `http://localhost:3000/api`. `GET /api/salud` verifica el servicio y la conexión a la base de datos; `GET /api/salud/vivo` solo confirma que el proceso responde.

La guía completa (instalación de PostgreSQL, Docker y pruebas con ejemplos) está en [docs/06-guia-desarrollo.md](../docs/06-guia-desarrollo.md).

## Scripts

| Comando | Descripción |
|---|---|
| `npm run dev` | Inicia la API en modo desarrollo con recarga automática |
| `npm run build` | Genera el cliente de Prisma y compila TypeScript en `dist/` |
| `npm start` | Inicia la versión compilada |
| `npm run typecheck` | Verifica los tipos sin compilar |
| `npm test` | Ejecuta las pruebas de integración |
| `npm run db:migrate` | Crea y aplica migraciones en desarrollo |
| `npm run db:deploy` | Aplica las migraciones pendientes (producción) |
| `npm run db:seed` | Carga los datos de demostración |
| `npm run db:reset` | Elimina y recrea la base de datos con los datos de demostración |
| `npm run db:studio` | Abre Prisma Studio para explorar los datos |

## Variables de entorno

| Variable | Descripción | Valor por defecto |
|---|---|---|
| `NODE_ENV` | Entorno de ejecución | `development` |
| `PORT` | Puerto HTTP | `3000` |
| `DATABASE_URL` | Cadena de conexión a PostgreSQL | — (obligatoria) |
| `JWT_SECRET` | Clave de firma de los tokens (mínimo 32 caracteres) | — (obligatoria) |
| `JWT_EXPIRES_IN` | Vigencia de los tokens | `1d` |
| `CORS_ORIGIN` | Orígenes permitidos, separados por comas | `*` |
| `TRUST_PROXY` | Proxies inversos de confianza (`false`, `true` o número de saltos) | `true` |
| `ZONA_HORARIA` | Zona horaria para la fecha actual | `America/Bogota` |

La API valida estas variables al iniciar y se detiene con un mensaje claro si alguna falta o es inválida.

## Contrato de la API

Los endpoints, formatos y códigos de respuesta se documentan en [docs/05-api.md](../docs/05-api.md).
