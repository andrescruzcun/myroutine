# Diagrama de componentes

Vista de desarrollo del modelo 4+1. Muestra los tres clientes, la API REST organizada en capas y módulos, y la base de datos. El cliente de escritorio incorpora la interfaz compilada del cliente web. `saludService` no usa un repositorio: comprueba la conexión directamente con el cliente de Prisma.

```mermaid
flowchart TB
    subgraph Clientes
        direction LR
        WEB["Cliente web<br/>React"]
        ESC["Cliente de escritorio<br/>Electron + interfaz web"]
        MOV["Cliente móvil<br/>React Native + Expo"]
        NOT["Notificaciones locales<br/>recordatorios 15 min antes"]
        ESC --- NOT
        MOV --- NOT
    end

    subgraph API["API REST · Node.js + Express"]
        direction TB
        MW["Middlewares<br/>Helmet · CORS · límite de solicitudes · autenticación JWT · validación Zod · manejo de errores"]

        subgraph PRES["Capa de presentación · routes + controllers"]
            direction LR
            R0["salud"]
            R1["auth"]
            R2["usuarios"]
            R3["tareas"]
            R4["rutinas"]
            R5["horarios"]
        end

        subgraph NEG["Capa de negocio · services"]
            direction LR
            S0["saludService"]
            S1["authService<br/>bcrypt · JWT"]
            S2["usuarioService"]
            S3["tareaService<br/>estado por fecha · progreso diario"]
            S4["rutinaService"]
            S5["horarioService"]
        end

        subgraph DAT["Capa de acceso a datos · repositories"]
            direction LR
            P1["usuarioRepository"]
            P2["tareaRepository<br/>tareas y cumplimientos"]
            P3["rutinaRepository"]
            P4["horarioRepository"]
        end

        ORM["Prisma Client<br/>adaptador pg"]
    end

    DB[("PostgreSQL")]

    WEB -- "HTTPS/JSON + JWT" --> MW
    ESC -- "HTTPS/JSON + JWT" --> MW
    MOV -- "HTTPS/JSON + JWT" --> MW
    MW --> PRES
    PRES --> NEG
    NEG --> DAT
    DAT --> ORM
    S0 -- "SELECT 1" --> ORM
    ORM -- "SQL" --> DB
```
