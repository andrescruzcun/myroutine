# Cliente web

Aplicación de una sola página construida con React, Vite y TypeScript. Consume la API REST del backend.

## Instalación y ejecución

```bash
cd web
npm install
npm run dev
```

La aplicación queda disponible en `http://localhost:5173`.

## Configuración

| Variable | Descripción | Valor por defecto |
|---|---|---|
| `VITE_API_URL` (archivo `.env`) | URL base de la API | `http://localhost:3000/api` |

En producción, Render define `VITE_API_URL=https://myroutine-api.onrender.com/api` durante el build del sitio estático (ver [docs/07-despliegue.md](../docs/07-despliegue.md#5-cliente-web-en-render)).

## Compilación

```bash
npm run build
```

Los archivos estáticos se generan en `dist/`.

## Versión publicada

[`https://myroutine-web.onrender.com`](https://myroutine-web.onrender.com)


## Funcionalidades del cliente web

| Requisito | Funcionalidad |
|---|---|
| RF-01 | Registro de usuarios |
| RF-02 | Inicio y cierre de sesión |
| RF-03 | Gestión de tareas y filtros por fecha y estado |
| RF-04 | Gestión de rutinas y actividades recurrentes |
| RF-05 | Gestión de bloques de horario semanal |
| RF-06 | Seguimiento del cumplimiento de tareas |
| RF-08 | Visualización del progreso diario |

El requisito RF-07, correspondiente a recordatorios locales,
aplica únicamente a escritorio y móvil.

El cliente de escritorio reutiliza esta misma interfaz
(ver [escritorio/README.md](../escritorio/README.md)).

## Tecnologías utilizadas

- React: construcción de interfaces mediante componentes.
- TypeScript: tipado estático del código.
- Vite: servidor de desarrollo y compilación.
- CSS: estilos de la interfaz.
- Fetch API: comunicación con el servidor.
- JWT: autenticación de solicitudes protegidas.
- ESLint: análisis estático del código.
- Render: alojamiento del cliente web.

## Estructura del código fuente

    web/
    ├── public/
    ├── src/
    │   ├── assets/
    │   ├── pages/
    │   │   ├── Dashboard.tsx
    │   │   ├── Rutinas.tsx
    │   │   └── Horarios.tsx
    │   ├── services/
    │   │   └── api.ts
    │   ├── App.tsx
    │   ├── App.css
    │   ├── index.css
    │   └── main.tsx
    ├── package.json
    └── vite.config.ts

### Responsabilidades

- App.tsx: registro, autenticación y cierre de sesión.
- Dashboard.tsx: agenda, tareas y progreso diario.
- Rutinas.tsx: rutinas y actividades recurrentes.
- Horarios.tsx: gestión del horario semanal.
- api.ts: comunicación con los endpoints de la API REST.
- App.css e index.css: presentación visual de la aplicación.

## Comunicación con el servidor

El cliente web consume la API REST mediante solicitudes HTTP
y utiliza JSON como formato de intercambio de información.

Las operaciones protegidas incluyen un token JWT en el
encabezado Authorization.

El cliente no accede directamente a PostgreSQL.
Todas las operaciones sobre la base de datos se realizan
a través del backend.

El token se conserva en memoria durante la sesión.
Al recargar la página es necesario autenticarse nuevamente.

Si la API responde 401 a una petición autenticada, el token se elimina
y se muestra el inicio de sesión con el aviso de sesión vencida.

## Configuración para desarrollo

Para utilizar el backend publicado, crear un archivo
web/.env.local con el siguiente contenido:

    VITE_API_URL=https://myroutine-api.onrender.com/api

Para utilizar el backend local:

    VITE_API_URL=http://localhost:3000/api

Reiniciar Vite después de modificar las variables de entorno.

No incluir contraseñas, secretos JWT ni credenciales de
base de datos en el cliente web o en el repositorio.

## Validación técnica

Ejecutar desde la carpeta web:

    npm run build
    npm run lint

El primer comando verifica TypeScript y genera los archivos
de producción. El segundo ejecuta el análisis de ESLint.

## Pruebas funcionales

| Prueba | Resultado esperado |
|---|---|
| Registro | Crear una cuenta válida |
| Autenticación | Acceder con credenciales correctas |
| Tareas | Crear, consultar, editar y eliminar |
| Filtros | Mostrar tareas por fecha y estado |
| Cumplimiento | Alternar entre pendiente y completada |
| Rutinas | Gestionar rutinas y actividades recurrentes |
| Horarios | Crear, consultar, editar y eliminar bloques |
| Validación | Rechazar horas finales anteriores a la inicial |
| Progreso | Actualizar totales y porcentaje diario |
| Persistencia | Recuperar los datos después de iniciar sesión nuevamente |
| Cierre de sesión | Eliminar la sesión del cliente |

La integración con escritorio y móvil se verificó con una misma
cuenta en las tres plataformas (ver
[docs/08-pruebas-web.md](../docs/08-pruebas-web.md), sección 6).

## Despliegue

El cliente web utiliza el sitio estático definido en render.yaml.

La compilación y publicación se ejecutan automáticamente
cuando se integran cambios de web/ en la rama main,
según la configuración de Render.

Consultar docs/07-despliegue.md para obtener más información.

## Limitaciones

- Se requiere conexión a la API REST.
- No existe modo de funcionamiento sin conexión.
- Los recordatorios locales corresponden a escritorio y móvil.
- No existe integración con calendarios externos.
- Los bloques de horario deben comenzar y finalizar el mismo día.
- La primera solicitud a la API puede tardar si el servidor
  está suspendido por inactividad.
