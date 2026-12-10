# Backend · API REST

Node.js + Express + TypeScript + Prisma (PostgreSQL). Capa servidor de la arquitectura cliente-servidor.

## Estructura por capas

```
src/
├── routes/         Presentación: define endpoints y los asocia a controladores
├── controllers/    Presentación: lee la petición HTTP y arma la respuesta
├── services/       Negocio: reglas y validaciones
├── repositories/   Acceso a datos: consultas con Prisma
├── middlewares/    Autenticación JWT, manejo de errores
├── config/         Variables de entorno y configuración
└── index.ts        Punto de entrada
prisma/
└── schema.prisma   Modelo de datos
```

## Instalación y ejecución

```bash
cd backend
npm install
cp .env.example .env    # editar DATABASE_URL y JWT_SECRET
npx prisma migrate dev
npm run dev
```

La API queda disponible en `http://localhost:3000/api`. El endpoint `GET /api/salud` permite verificar que el servicio está activo.
