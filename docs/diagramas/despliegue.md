# Diagrama de despliegue

Vista física del modelo 4+1. Muestra los nodos de ejecución en producción, los artefactos desplegados en cada uno y los protocolos de comunicación. El procedimiento se describe en [07-despliegue.md](../07-despliegue.md).

```mermaid
flowchart LR
    subgraph PC["🖥️ PC · Windows"]
        EXE["«artefacto»<br/>MyRoutine-Setup.exe<br/>Electron + interfaz web"]
    end

    subgraph NAV["🌐 Navegador web"]
        SPA["«artefacto»<br/>Aplicación web<br/>React"]
    end

    subgraph TEL["📱 Teléfono · Android"]
        APK["«artefacto»<br/>MyRoutine.apk<br/>React Native + Expo"]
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
        ACT["GitHub Actions<br/>compila el .exe"]
        REL["Releases<br/>.exe y .apk"]
    end

    EAS["☁️ Expo · EAS Build<br/>compila el .apk"]

    NAV -- "HTTPS" --> WEBB
    EXE -- "HTTPS · JSON · JWT" --> APIR
    SPA -- "HTTPS · JSON · JWT" --> APIR
    APK -- "HTTPS · JSON · JWT" --> APIR
    APIR -- "TLS · TCP 5432 · Prisma" --> PG
    REPO -. "despliegue automático en cada commit a main" .-> APIR
    REPO -. "despliegue automático si cambia web/" .-> WEBB
    REPO -. "cambios en escritorio/" .-> ACT
    ACT -. "publica" .-> REL
    REPO -. "compilación manual" .-> EAS
    EAS -. "publicación manual" .-> REL
    REL -. "descarga e instalación" .-> PC
    REL -. "descarga e instalación" .-> TEL
```
