# Diagrama de paquetes

Vista de desarrollo del modelo 4+1. Presenta la organización del repositorio y las dependencias entre los paquetes del backend. Entre capas, el recorrido es `routes` → `controllers` → `services` → `repositories`. Los paquetes `middlewares`, `schemas`, `utils` y `config` son transversales: aportan autenticación, validación, tipos de datos, utilidades y configuración.

```mermaid
flowchart TB
    subgraph REPO["myroutine"]
        direction TB

        subgraph CLI["Clientes"]
            direction LR
            WEB["📦 web"]
            ESC["📦 escritorio"]
            MOV["📦 movil"]
        end

        subgraph BACK["📦 backend"]
            direction TB
            IDX["index.ts · app.ts"]
            ROU["📦 routes"]
            MID["📦 middlewares"]
            SCH["📦 schemas"]
            CON["📦 controllers"]
            SER["📦 services"]
            REP["📦 repositories"]
            UTI["📦 utils"]
            CFG["📦 config"]
            PRI["📦 prisma"]
            TST["📦 tests"]
        end

        DBS["📦 database"]
        DOC["📦 docs"]
    end

    WEB -. "«usa» API REST" .-> ROU
    ESC -. "«usa» API REST" .-> ROU
    MOV -. "«usa» API REST" .-> ROU

    ESC -. "«incorpora» interfaz compilada" .-> WEB

    IDX --> ROU
    IDX --> MID
    IDX --> CFG
    ROU --> MID
    ROU --> CON
    ROU --> SCH
    MID --> UTI
    MID --> CFG
    CON --> SER
    CON --> MID
    SER --> REP
    SER --> SCH
    SER --> UTI
    SER --> CFG
    UTI --> CFG
    REP --> CFG
    CFG --> PRI
    TST -. "«prueba»" .-> IDX
    PRI -. "«genera»" .-> DBS
```
