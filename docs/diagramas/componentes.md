# Diagrama de componentes

Vista de desarrollo del modelo 4+1. Muestra los tres clientes, la API REST organizada en capas y módulos, y la base de datos.

```mermaid
flowchart TB
    subgraph Clientes
        direction LR
        WEB["Cliente web<br/>React"]
        ESC["Cliente de escritorio<br/>Electron"]
        MOV["Cliente móvil<br/>React Native"]
        NOT["Notificaciones locales<br/>recordatorios 15 min antes"]
        ESC --- NOT
        MOV --- NOT
    end

    subgraph API["API REST · Node.js + Express"]
        direction TB
        MW["Middlewares<br/>autenticación JWT · manejo de errores"]

        subgraph PRES["Capa de presentación · routes + controllers"]
            direction LR
            R1["auth"]
            R2["usuarios"]
            R3["tareas"]
            R4["rutinas"]
            R5["horarios"]
        end

        subgraph NEG["Capa de negocio · services"]
            direction LR
            S1["AuthService"]
            S2["UsuarioService"]
            S3["TareaService<br/>incluye progreso diario"]
            S4["RutinaService"]
            S5["HorarioService"]
        end

        subgraph DAT["Capa de acceso a datos · repositories"]
            direction LR
            P1["UsuarioRepository"]
            P2["TareaRepository"]
            P3["RutinaRepository"]
            P4["HorarioRepository"]
        end

        ORM["Prisma Client"]
    end

    DB[("PostgreSQL")]

    WEB -- "HTTP/JSON + JWT" --> MW
    ESC -- "HTTP/JSON + JWT" --> MW
    MOV -- "HTTP/JSON + JWT" --> MW
    MW --> PRES
    PRES --> NEG
    NEG --> DAT
    DAT --> ORM
    ORM -- "SQL" --> DB
```
