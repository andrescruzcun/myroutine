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

## Recordatorios (RF-07)

Con la sesión iniciada, se envía una notificación 15 minutos antes de cada tarea pendiente con hora. Al cerrar la ventana la aplicación queda en la bandeja del sistema; para terminarla se usa **Salir** en el icono.

Para usar la API local: definir `MYROUTINE_API_URL=http://localhost:3000/api` antes de `npm start`. Pruebas: `npm test`.
