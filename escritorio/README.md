# Cliente de escritorio

Electron. Genera el instalador `.exe` para Windows. Puede reutilizar la interfaz del cliente web.

## Crear el proyecto (pendiente)

```bash
cd escritorio
npm init -y
npm install -D electron electron-builder
npm start              # ejecutar en modo desarrollo
npm run dist           # generar el .exe en release/
```

El `.exe` final se publica en los Releases del repositorio y se enlaza en el README principal.
