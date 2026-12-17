# MyRoutine

Aplicación multiplataforma para organizar la rutina diaria: tareas, horarios y rutinas. Proyecto académico del curso **Arquitectura de Software** (Ingeniería de Sistemas, CUN).

El sistema sigue una arquitectura **cliente-servidor por capas**: un único backend (API REST) atiende a tres clientes (web, escritorio y móvil) que comparten la misma lógica de negocio y la misma base de datos.

## Integrantes

- Andres Cruz
- Juan Penagos
- Daniela Velasquez
- Katheryn Rojas

## Estructura del repositorio

```
myroutine/
├── backend/      API REST (Node.js + Express + TypeScript + Prisma)
├── web/          Cliente web (React)
├── escritorio/   Cliente de escritorio (Electron, genera .exe)
├── movil/        Cliente móvil (React Native, genera .apk)
├── database/     Scripts SQL de la base de datos (PostgreSQL)
├── docs/         Análisis, diseño, diagramas, guía de desarrollo y despliegue
├── docker-compose.yml   PostgreSQL para desarrollo local
└── render.yaml          Configuración del despliegue de la API y del cliente web en Render
```

## Tecnologías

| Capa | Tecnología |
|---|---|
| Base de datos | PostgreSQL 16 |
| Acceso a datos | Prisma ORM 7 |
| Backend / API | Node.js 22, Express 5, TypeScript, Zod, JWT |
| Pruebas | Vitest, Supertest |
| Despliegue | Render (API y cliente web), Neon (PostgreSQL) |
| Web | React |
| Escritorio | Electron |
| Móvil | React Native |

## Requisitos previos

- Node.js 20 o superior y npm
- PostgreSQL 15 o superior, o Docker
- Git
- Para móvil: Android Studio (SDK de Android) o un dispositivo Android

## Instalación

1. Clonar el repositorio
   ```bash
   git clone https://github.com/andrescruzcun/myroutine.git
   cd myroutine
   ```
2. Levantar la base de datos y la API:
   ```bash
   docker compose up -d
   cd backend
   npm install
   cp .env.example .env
   npm run db:migrate
   npm run db:seed
   npm run dev
   ```
   La API queda en `http://localhost:3000/api`. El procedimiento completo, incluida la instalación sin Docker, está en la [guía de desarrollo](docs/06-guia-desarrollo.md).
3. Ejecutar el cliente deseado:
   - Web: [web/README.md](web/README.md)
   - Escritorio: [escritorio/README.md](escritorio/README.md)
   - Móvil: [movil/README.md](movil/README.md)

## Usuario de demostración

| Correo | Contraseña |
|---|---|
| `demo@myroutine.com` | `MyRoutine2026` |

## Despliegue

La API y el cliente web se publican en Render y la base de datos en Neon, todos en planes gratuitos. El procedimiento y la justificación están en [docs/07-despliegue.md](docs/07-despliegue.md).

| Recurso | URL |
|---|---|
| Cliente web | [`https://myroutine-web.onrender.com`](https://myroutine-web.onrender.com) |
| URL base de la API | `https://myroutine-api.onrender.com/api` |
| Verificación de estado | [`https://myroutine-api.onrender.com/api/salud`](https://myroutine-api.onrender.com/api/salud) |

El plan gratuito suspende el servicio tras 15 minutos sin tráfico; la primera petición posterior puede tardar cerca de un minuto.

## Ejecutables

Los instaladores se publican en la sección [Releases](https://github.com/andrescruzcun/myroutine/releases) del repositorio:

| Entorno | Archivo |
|---|---|
| Escritorio (Windows) | `MyRoutine-Setup.exe` |
| Móvil (Android) | `MyRoutine.apk` |

## Documentación

- [Requisitos](docs/01-requisitos.md)
- [Actores](docs/02-actores.md)
- [Casos de uso](docs/03-casos-de-uso.md)
- [Arquitectura](docs/04-arquitectura.md)
- [API](docs/05-api.md)
- [Guía de desarrollo local](docs/06-guia-desarrollo.md)
- [Despliegue](docs/07-despliegue.md)
- [Diagramas](docs/diagramas/)
