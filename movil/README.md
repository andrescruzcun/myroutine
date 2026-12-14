# Cliente móvil

Aplicación para Android construida con React Native y Expo. Consume la misma API REST que los demás clientes.

## Instalación y ejecución

```bash
cd movil
npm install
npx expo start
```

La aplicación se abre en un emulador de Android o en un dispositivo con Expo Go.

## Configuración

La URL base de la API se define en la variable `EXPO_PUBLIC_API_URL` del archivo `.env`:

| Entorno | Valor |
|---|---|
| Emulador de Android con la API local | `http://10.0.2.2:3000/api` |
| Teléfono físico con la API local | `http://IP_DEL_EQUIPO:3000/api` |
| Producción | `https://myroutine-api.onrender.com/api` (ver [docs/07-despliegue.md](../docs/07-despliegue.md)) |

## Generación del APK

```bash
eas build -p android --profile preview
```

El archivo `MyRoutine.apk` se publica en la sección Releases del repositorio.
