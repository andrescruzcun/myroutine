# Cliente de escritorio

Aplicación de escritorio para Windows construida con Electron. Reutiliza la interfaz del cliente web, consume la misma API REST y añade recordatorios, ejecución en la bandeja del sistema e instalador.

## Instalación y ejecución

```bash
cd escritorio
npm install
npm start
```

`npm start` compila la interfaz de `../web`, compila el proceso principal y abre la aplicación.

## Configuración

La URL base de la API se define con la variable de entorno `MYROUTINE_API_URL` al compilar:

| Entorno | Valor |
|---|---|
| Producción (predeterminado) | `https://myroutine-api.onrender.com/api` (ver [docs/07-despliegue.md](../docs/07-despliegue.md)) |
| API local | `http://localhost:3000/api` |

```bash
MYROUTINE_API_URL=http://localhost:3000/api npm start
```

En Windows (PowerShell): `$env:MYROUTINE_API_URL="http://localhost:3000/api"; npm start`.

## Estructura

| Archivo | Responsabilidad |
|---|---|
| `scripts/compilar-web.mjs` | Compila el cliente web en `renderer/` con la URL de la API |
| `src/main.ts` | Proceso principal: ventana, bandeja del sistema y revisión de recordatorios |
| `src/preload.ts` | Detecta en la interfaz el inicio y el cierre de sesión |
| `src/sesion.ts` | Conserva el token en memoria mientras la sesión está activa |
| `src/recordatorios.ts` | Selecciona las tareas que deben notificarse |
| `tests/` | Pruebas de recordatorios y de sesión |

## Generación del instalador

```bash
npm run dist
```

El instalador `MyRoutine-Setup.exe` se genera en `release/` con electron-builder. Al integrar cambios de `escritorio/` en `main`, GitHub Actions ejecuta las pruebas, genera el instalador y lo publica en la sección [Releases](https://github.com/andrescruzcun/myroutine/releases) del repositorio.

## Recordatorios (RF-07)

Con la sesión iniciada, la aplicación consulta las tareas cada 30 segundos y envía una notificación 15 minutos antes de cada tarea pendiente con hora. Al cerrar la ventana la aplicación queda en la bandeja del sistema; para terminarla se usa **Salir** en el icono.

Si la sesión vence, la aplicación vuelve al inicio de sesión. Cuando esto ocurre durante la revisión de recordatorios, incluso con la ventana cerrada, también envía una notificación para que el usuario ingrese de nuevo.

## Pruebas

`npm test` ejecuta 8 pruebas automatizadas sobre la selección de recordatorios y el ciclo de la sesión.
