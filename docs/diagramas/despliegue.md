# Diagrama de despliegue

Vista física del modelo 4+1. Muestra los nodos de ejecución, los artefactos desplegados en cada uno y los protocolos de comunicación.

```mermaid
flowchart LR
    subgraph PC["🖥️ PC · Windows"]
        EXE["«artefacto»<br/>MyRoutine-Setup.exe<br/>Electron"]
    end

    subgraph NAV["🌐 Equipo con navegador"]
        SPA["«artefacto»<br/>Aplicación web<br/>React"]
    end

    subgraph TEL["📱 Teléfono · Android"]
        APK["«artefacto»<br/>MyRoutine.apk<br/>React Native"]
    end

    subgraph SRV["🗄️ Servidor de aplicaciones"]
        NODE["«entorno de ejecución»<br/>Node.js"]
        APIR["«artefacto»<br/>API REST · Express"]
        NODE --- APIR
    end

    subgraph SBD["🗄️ Servidor de base de datos"]
        PG[("«SGBD»<br/>PostgreSQL")]
    end

    EXE -- "HTTPS · JSON" --> APIR
    SPA -- "HTTPS · JSON" --> APIR
    APK -- "HTTPS · JSON" --> APIR
    APIR -- "TCP 5432 · Prisma" --> PG
```
