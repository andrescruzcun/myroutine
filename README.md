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
├── escritorio/   Cliente de escritorio (Electron, reutiliza la interfaz de web/, genera .exe)
├── movil/        Cliente móvil (React Native + Expo, genera .apk)
├── database/     Scripts SQL de la base de datos (PostgreSQL)
├── docs/         Análisis, diseño, diagramas, guía de desarrollo y despliegue
├── .github/      Compilación y publicación automática del instalador de Windows
├── docker-compose.yml   PostgreSQL para desarrollo local
└── render.yaml          Configuración del despliegue de la API y del cliente web en Render
```

## Tecnologías

| Capa | Tecnología |
|---|---|
| Base de datos | PostgreSQL 16 |
| Acceso a datos | Prisma ORM 7 |
| Backend / API | Node.js 22, Express 5, TypeScript, Zod, JWT |
| Web | React 19, Vite, TypeScript |
| Escritorio | Electron, TypeScript, electron-builder |
| Móvil | React Native, Expo SDK 58, TypeScript |
| Pruebas | Vitest y Supertest (API), ejecutor de pruebas de Node.js (escritorio y móvil) |
| Despliegue | Render (API y cliente web), Neon (PostgreSQL), GitHub Releases (ejecutables) |

## Requisitos previos

- Node.js 22.13 o superior y npm (la API también admite Node.js 20)
- PostgreSQL 15 o superior, o Docker
- Git
- Para móvil: un teléfono Android con Expo Go o un emulador de Android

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

- **Windows:** descargar y ejecutar `MyRoutine-Setup.exe`. El instalador no tiene firma digital, por lo que Windows puede mostrar una advertencia de SmartScreen; se continúa con **Más información → Ejecutar de todas formas**.
- **Android:** descargar `MyRoutine.apk` en el teléfono, abrirlo y autorizar la instalación de aplicaciones de orígenes desconocidos cuando el sistema lo solicite.

Ambos ejecutables usan la API publicada, por lo que no requieren configuración adicional.

## Documentación

- [Requisitos](docs/01-requisitos.md)
- [Actores](docs/02-actores.md)
- [Casos de uso](docs/03-casos-de-uso.md)
- [Arquitectura](docs/04-arquitectura.md)
- [API](docs/05-api.md)
- [Guía de desarrollo local](docs/06-guia-desarrollo.md)
- [Despliegue](docs/07-despliegue.md)
- [Pruebas del cliente web](docs/08-pruebas-web.md)
- [Diagramas](docs/diagramas/)
- Cliente móvil: [arquitectura](movil/docs/arquitectura.md), [pruebas](movil/docs/pruebas.md) e [informe de desarrollo](movil/docs/informe.md)
