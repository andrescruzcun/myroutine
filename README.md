# MyRoutine

Aplicación multiplataforma para organizar la rutina diaria: tareas, horarios y rutinas. Proyecto académico del curso **Arquitectura de Software** (Ingeniería de Sistemas, CUN).

El sistema sigue una arquitectura **cliente-servidor por capas**: un único backend (API REST) atiende a tres clientes (web, escritorio y móvil) que comparten la misma lógica de negocio y la misma base de datos.

## Integrantes

| Integrante | Responsabilidad |
|---|---|
| Andres Cruz | Backend, API, arquitectura y diagramas |
| Juan | Requisitos funcionales y no funcionales |
| Daniela Velasquez | Actores y roles |
| Katheryn | Casos de uso |

## Estructura del repositorio

```
myroutine/
├── backend/      API REST (Node.js + Express + TypeScript + Prisma)
├── web/          Cliente web (React)
├── escritorio/   Cliente de escritorio (Electron, genera .exe)
├── movil/        Cliente móvil (React Native, genera .apk)
├── database/     Scripts SQL de la base de datos (PostgreSQL)
└── docs/         Análisis, diseño y diagramas (insumo del documento IEEE)
```

## Tecnologías

| Capa | Tecnología |
|---|---|
| Base de datos | PostgreSQL |
| Acceso a datos | Prisma ORM |
| Backend / API | Node.js, Express, TypeScript |
| Web | React |
| Escritorio | Electron |
| Móvil | React Native |

## Requisitos previos

- Node.js 20 o superior y npm
- PostgreSQL 15 o superior
- Git
- Para móvil: Android Studio (SDK de Android) o un dispositivo Android

## Instalación

> Las instrucciones se completarán a medida que se implemente cada entorno.

1. Clonar el repositorio
   ```bash
   git clone https://github.com/andrescruzcun/myroutine.git
   cd myroutine
   ```
2. Crear la base de datos: ver [database/README.md](database/README.md)
3. Levantar el backend: ver [backend/README.md](backend/README.md)
4. Ejecutar el cliente deseado:
   - Web: [web/README.md](web/README.md)
   - Escritorio: [escritorio/README.md](escritorio/README.md)
   - Móvil: [movil/README.md](movil/README.md)

## Ejecutables

| Entorno | Archivo | Enlace |
|---|---|---|
| Escritorio | `MyRoutine-Setup.exe` | _Pendiente (Releases)_ |
| Móvil | `MyRoutine.apk` | _Pendiente (Releases)_ |
| Web | — | _Pendiente (URL de despliegue)_ |

## Documentación

- [Requisitos](docs/01-requisitos.md)
- [Actores](docs/02-actores.md)
- [Casos de uso](docs/03-casos-de-uso.md)
- [Arquitectura](docs/04-arquitectura.md)
- [API](docs/05-api.md)
- [Diagramas](docs/diagramas/)

## Video de sustentación

_Pendiente (enlace al video, máximo 5 minutos)._

## Fecha de entrega

3 de enero de 2027.
