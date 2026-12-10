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

Desde el emulador de Android, el `localhost` del equipo de desarrollo corresponde a `http://10.0.2.2:3000/api`.

## Generación del APK

```bash
eas build -p android --profile preview
```

El archivo `MyRoutine.apk` se publica en la sección Releases del repositorio.
