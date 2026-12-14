# Cliente web

Aplicación de una sola página construida con React, Vite y TypeScript. Consume la API REST del backend.

## Instalación y ejecución

```bash
cd web
npm install
npm run dev
```

La aplicación queda disponible en `http://localhost:5173`.

## Configuración

| Variable | Descripción | Valor por defecto |
|---|---|---|
| `VITE_API_URL` (archivo `.env`) | URL base de la API | `http://localhost:3000/api` |

En producción se utiliza `VITE_API_URL=https://myroutine-api.onrender.com/api` en `web/.env.production`.

## Compilación

```bash
npm run build
```

Los archivos estáticos se generan en `dist/`.
