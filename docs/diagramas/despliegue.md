# Diagrama de despliegue

Vista física del modelo 4+1. Muestra los nodos de ejecución en producción, los artefactos desplegados en cada uno y los protocolos de comunicación. El procedimiento se describe en [07-despliegue.md](../07-despliegue.md).

```mermaid
flowchart LR
    subgraph PC["🖥️ PC · Windows"]
        EXE["«artefacto»<br/>MyRoutine-Setup.exe<br/>Electron"]
    end

    subgraph NAV["🌐 Navegador web"]
        SPA["«artefacto»<br/>Aplicación web<br/>React"]
    end

    subgraph TEL["📱 Teléfono · Android"]
        APK["«artefacto»<br/>MyRoutine.apk<br/>React Native"]
    end

    subgraph RENDER["☁️ Render · Web Service (Virginia)"]
        NODE["«entorno de ejecución»<br/>Node.js 22"]
        APIR["«artefacto»<br/>API REST · Express<br/>myroutine-api"]
        NODE --- APIR
    end

    subgraph RSTATIC["☁️ Render · Static Site"]
        WEBB["«artefacto»<br/>Compilación de React"]
    end

    subgraph NEON["☁️ Neon · PostgreSQL serverless (AWS us-east-1)"]
        PG[("«SGBD»<br/>PostgreSQL")]
    end

    subgraph GH["GitHub"]
        REPO["Repositorio<br/>andrescruzcun/myroutine"]
        REL["Releases<br/>.exe y .apk"]
    end

    NAV -- "HTTPS" --> WEBB
    EXE -- "HTTPS · JSON · JWT" --> APIR
    SPA -- "HTTPS · JSON · JWT" --> APIR
    APK -- "HTTPS · JSON · JWT" --> APIR
    APIR -- "TLS · TCP 5432 · Prisma" --> PG
    REPO -. "despliegue automático en cada commit a main" .-> APIR
    REL -. "descarga e instalación" .-> PC
    REL -. "descarga e instalación" .-> TEL
```
