# Cliente de escritorio

Aplicación de escritorio para Windows construida con Electron. Reutiliza la interfaz del cliente web y consume la misma API REST.

## Instalación y ejecución

```bash
cd escritorio
npm install
npm start
```

## Configuración

| Entorno | URL base de la API |
|---|---|
| Desarrollo | `http://localhost:3000/api` |
| Producción | `https://myroutine-api.onrender.com/api` (ver [docs/07-despliegue.md](../docs/07-despliegue.md)) |

## Generación del instalador

```bash
npm run dist
```

El instalador `MyRoutine-Setup.exe` se genera en `release/` con electron-builder y se publica en la sección Releases del repositorio.
