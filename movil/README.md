# Cliente móvil

React Native (sugerido: Expo). Genera el `.apk` para Android.

## Crear el proyecto (pendiente)

```bash
cd movil
npx create-expo-app@latest .
npx expo start
```

Para generar el `.apk`: `eas build -p android --profile preview` (o `npx expo run:android` y compilar con Gradle).

Nota: en el emulador de Android, `localhost` del PC es `http://10.0.2.2:3000/api`.
