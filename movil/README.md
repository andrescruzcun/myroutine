# Cliente móvil

Aplicación para Android construida con React Native y Expo (SDK 58). Consume la misma API REST que los demás clientes.

Funciones: registro, inicio y cierre de sesión, panel con progreso diario, tareas, rutinas, horarios, perfil (solo lectura) y recordatorios locales 15 minutos antes de cada tarea.

## Requisitos

- Node.js 22.13 o superior (Expo SDK 58 no funciona con Node 20)
- Cuenta gratuita en [expo.dev](https://expo.dev) para generar el APK
- Teléfono Android o emulador

## Instalación (la primera vez)

```bash
cd movil
npm run preparar
npm run tipos
npm test
```

`preparar` instala Expo y agrega las librerías restantes en las versiones compatibles con el SDK. Modifica `package.json` y crea `package-lock.json`: **confirmar ambos en Git**, porque EAS Build los necesita.

## Ejecución

```bash
cp .env.example .env      # PowerShell: Copy-Item .env.example .env
npx expo start
```

Abrir con Expo Go (debe ser compatible con SDK 58) o presionar `a` para el emulador. Los recordatorios deben verificarse en el APK.

## Configuración

La URL base de la API se define en `EXPO_PUBLIC_API_URL` (archivo `.env`):

| Entorno | Valor |
|---|---|
| Emulador de Android con la API local | `http://10.0.2.2:3000/api` |
| Teléfono físico con la API local | `http://IP_DEL_EQUIPO:3000/api` (misma red Wi-Fi) |
| Producción (predeterminado) | `https://myroutine-api.onrender.com/api` |

El APK usa la URL definida en `eas.json` (HTTPS).

## Generación del APK

Desde `movil/`, después de `npm run preparar`:

```bash
npx eas-cli@latest login
npx eas-cli@latest init      # una sola vez: vincula el proyecto y agrega su ID a app.json
npm run apk
```

Al terminar, EAS muestra un enlace para descargar el APK. Renombrarlo a `MyRoutine.apk` y publicarlo en Releases.

## Documentación

- [Arquitectura del cliente móvil](docs/arquitectura.md)
- [Pruebas](docs/pruebas.md)
