# Diagrama de paquetes

Vista de desarrollo del modelo 4+1. Presenta la organización del repositorio y la regla de dependencia entre las capas del backend: cada capa depende únicamente de la capa inmediatamente inferior.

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
            IDX["index.ts"]
            ROU["📦 routes"]
            CON["📦 controllers"]
            SER["📦 services"]
            REP["📦 repositories"]
            MID["📦 middlewares"]
            CFG["📦 config"]
            PRI["📦 prisma"]
        end

        DBS["📦 database"]
        DOC["📦 docs"]
    end

    WEB -. "«usa» API REST" .-> ROU
    ESC -. "«usa» API REST" .-> ROU
    MOV -. "«usa» API REST" .-> ROU

    IDX --> ROU
    IDX --> CFG
    ROU --> MID
    ROU --> CON
    CON --> SER
    SER --> REP
    REP --> PRI
    MID --> CFG
    PRI -. "«genera»" .-> DBS
```
