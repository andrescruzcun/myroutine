# 07 · Despliegue

Despliegue público de la API, de la base de datos y del cliente web, de modo que los clientes web, de escritorio y móvil consuman un único servicio.

## 1. Arquitectura de despliegue

| Componente | Plataforma | Plan | Función |
|---|---|---|---|
| API REST (Node.js) | [Render](https://render.com) — Web Service | Free | Ejecuta el backend y expone `https://<servicio>.onrender.com/api` |
| Base de datos | [Neon](https://neon.com) — PostgreSQL serverless | Free | Almacena los datos de todos los usuarios |
| Cliente web | Render — Static Site | Free | Publica la compilación de React en `https://<sitio>.onrender.com` |
| Cliente de escritorio | GitHub Releases | — | Distribuye `MyRoutine-Setup.exe`, compilado por GitHub Actions |
| Cliente móvil | GitHub Releases | — | Distribuye `MyRoutine.apk`, compilado con EAS Build |

El diagrama de [despliegue](diagramas/despliegue.md) representa esta topología. La comunicación entre clientes y API usa HTTPS, requisito de Android para conexiones de red en aplicaciones publicadas.

## 2. Selección de plataformas

Criterios: costo cero sin tarjeta de crédito (restricción del proyecto), despliegue automático desde GitHub, soporte de Node.js y PostgreSQL, y disponibilidad durante el periodo de evaluación.

| Opción | Evaluación (diciembre de 2026) | Decisión |
|---|---|---|
| Render Web Service (Free) | 512 MB de RAM y 750 horas de instancia al mes; se suspende tras 15 minutos sin tráfico y tarda alrededor de un minuto en reactivarse | **API** |
| Render PostgreSQL (Free) | 1 GB; la base de datos expira a los 30 días de creada | Descartada: expiraría durante el periodo de evaluación |
| Neon (Free) | 1 GB por proyecto y 100 horas de cómputo al mes; sin fecha de expiración; el cómputo se suspende tras 5 minutos de inactividad y se reactiva con la siguiente consulta | **Base de datos** |
| Railway (Free) | Crédito de 1 USD al mes, insuficiente para un servicio activo todo el mes | Descartada |
| Fly.io | Requiere tarjeta de crédito | Descartada |
| Vercel (Hobby) | Despliega Express sin configuración como una función serverless con arranque en frío reducido; no incluye PostgreSQL propio | Descartada para la API: el modelo de función serverless se aparta del servidor de aplicaciones documentado en la arquitectura cliente-servidor. Opción válida para el cliente web, descartada para centralizar la configuración en un solo Blueprint. |
| Render Static Site (Free) | Sitios estáticos servidos desde CDN con HTTPS; no se suspenden por inactividad y no consumen horas de instancia | **Cliente web** |
| Supabase (Free) | PostgreSQL de 500 MB; pausa el proyecto tras una semana sin actividad y requiere reactivación manual | Descartada: Neon se reactiva automáticamente con la siguiente consulta |

Consecuencia aceptada: el servicio gratuito de Render se suspende tras 15 minutos sin tráfico. Se mitiga con una verificación periódica de `/api/salud/vivo` que lo mantiene activo (sección 7.1).

## 3. Base de datos en Neon

1. Crear una cuenta en [neon.com](https://neon.com) (acceso con GitHub).
2. Crear un proyecto `myroutine` con PostgreSQL 16 o superior en la región **AWS US East (N. Virginia)**, la misma zona que la API.
3. En **Connect**, copiar la cadena de conexión **directa** (sin `-pooler` en el host). Tiene la forma:

   ```
   postgresql://USUARIO:CLAVE@ep-xxxx.us-east-1.aws.neon.tech/neondb?sslmode=require
   ```

4. Guardar la cadena: es el valor de `DATABASE_URL` en Render. No se publica en el repositorio.

El esquema se crea automáticamente en el primer despliegue con las migraciones de Prisma (`npm run db:deploy`). Los datos de demostración se cargan una sola vez desde un equipo de desarrollo:

```bash
cd backend
DATABASE_URL="CADENA_DE_NEON" npm run db:seed
```

En Windows (PowerShell): `$env:DATABASE_URL="CADENA_DE_NEON"; npm run db:seed`.

## 4. API en Render

El archivo [`render.yaml`](../render.yaml) de la raíz del repositorio describe el servicio (Blueprint de Render), de modo que la configuración queda versionada junto con el código.

| Parámetro | Valor |
|---|---|
| Nombre | `myroutine-api` |
| Región | Virginia (US East) |
| Directorio raíz | `backend` |
| Build | `npm ci --include=dev && npm run build && npm run db:deploy` |
| Start | `npm start` |
| Health check | `/api/salud/vivo` |
| Despliegue automático | En cada commit a `main` |

### Pasos

1. Crear una cuenta en [render.com](https://render.com) con la cuenta de GitHub propietaria del repositorio.
2. **New → Blueprint** y seleccionar el repositorio `myroutine`. Render detecta `render.yaml`.
3. Ingresar el valor de `DATABASE_URL` (cadena de Neon) cuando Render lo solicite. `JWT_SECRET` se genera automáticamente.
4. Confirmar con **Apply**. Render instala dependencias, compila, aplica las migraciones y arranca el servicio.
5. Verificar:

   ```bash
   curl https://myroutine-api.onrender.com/api/salud
   # {"estado":"ok","servicio":"myroutine-api","baseDatos":"conectada", ...}
   ```

El nombre del subdominio puede variar si `myroutine-api` ya está en uso; la URL definitiva se muestra en el panel del servicio.

### Variables de entorno en producción

| Variable | Valor |
|---|---|
| `NODE_ENV` | `production` |
| `DATABASE_URL` | Cadena de conexión de Neon (secreta) |
| `JWT_SECRET` | Generada por Render (secreta) |
| `JWT_EXPIRES_IN` | `7d` |
| `CORS_ORIGIN` | `*`: el cliente web y el de escritorio realizan las peticiones desde un navegador (Chromium, en el caso de Electron) y dependen de CORS; el origen del cliente de escritorio no es un dominio web. El cliente móvil no depende de CORS. |
| `TRUST_PROXY` | `true`: la API está detrás del proxy de Render y obtiene la IP del cliente de `X-Forwarded-For`, necesaria para los límites de solicitudes por IP |
| `ZONA_HORARIA` | `America/Bogota` |

Las migraciones se ejecutan en la fase de build porque el comando de pre-despliegue de Render no está disponible en el plan gratuito.

## 5. Cliente web en Render

El mismo archivo [`render.yaml`](../render.yaml) declara un segundo servicio, de tipo sitio estático, para el cliente web. Vite incorpora la URL de la API en el código compilado durante el build, por lo que `VITE_API_URL` se define como variable de entorno del sitio y no requiere un archivo `.env` en el repositorio.

| Parámetro | Valor |
|---|---|
| Nombre | `myroutine-web` |
| Tipo | Static Site |
| Directorio raíz | `web` |
| Build | `npm ci && npm run build` |
| Directorio publicado | `dist` |
| Variables de entorno | `NODE_VERSION=22`, `VITE_API_URL=https://myroutine-api.onrender.com/api` |
| Reescritura | `/*` → `/index.html` (aplicación de una sola página) |
| Despliegue automático | En cada commit a `main` que modifique `web/` |

### Pasos

1. En Render, abrir **Blueprints → myroutine** y ejecutar **Manual Sync** (o esperar la sincronización automática tras integrar el cambio en `main`). Render detecta el servicio `myroutine-web` y lo crea.
2. Esperar a que el primer build finalice con estado **Live**.
3. Abrir la URL del sitio (por ejemplo, `https://myroutine-web.onrender.com`) e iniciar sesión con el usuario de demostración.

A diferencia del Web Service, el sitio estático no se suspende por inactividad ni consume las 750 horas de instancia del plan gratuito. La primera petición a la API sí puede tardar si esta estaba suspendida.

Los navegadores aplican la política de mismo origen: el dominio del sitio difiere del de la API, por lo que esta debe autorizarlo mediante CORS. Con `CORS_ORIGIN=*` la autorización es inmediata. La variable admite también una lista de URL separadas por comas, pero restringirla al dominio del sitio bloquearía al cliente de escritorio, cuya interfaz se carga desde archivos locales (ver sección 8).

## 6. Conexión de los clientes

Cada cliente define la URL base de la API en una variable de entorno, para alternar entre el entorno local y producción sin modificar código.

| Cliente | Configuración | Valor en producción |
|---|---|---|
| Web (Vite + React) | `VITE_API_URL` en `web/.env` (local) o en el sitio estático de Render (producción) | `https://myroutine-api.onrender.com/api` |
| Escritorio (Electron) | `MYROUTINE_API_URL` al compilar; si no se define, usa producción | `https://myroutine-api.onrender.com/api` |
| Móvil (Expo) | `EXPO_PUBLIC_API_URL` en `movil/.env` (local) o en `movil/eas.json` (APK) | `https://myroutine-api.onrender.com/api` |

La primera petición puede tardar hasta un minuto si el servicio estaba suspendido; el cliente móvil espera hasta 75 segundos antes de informar un error.

### 6.1 Publicación de los ejecutables

| Ejecutable | Compilación | Publicación en Releases |
|---|---|---|
| `MyRoutine-Setup.exe` | GitHub Actions ([`escritorio.yml`](../.github/workflows/escritorio.yml)) en Windows, con cada cambio en `escritorio/`: ejecuta las pruebas y genera el instalador con electron-builder | Automática al integrar en `main` |
| `MyRoutine.apk` | EAS Build, perfil `preview` de [`eas.json`](../movil/eas.json), con `npm run apk` desde `movil/` | Manual |

El instalador de Windows incluye la interfaz de `web/` del momento de la compilación: un cambio que solo afecte a `web/` se publica en el sitio, pero requiere compilar de nuevo el instalador para llegar al escritorio.

## 7. Operación

| Tarea | Procedimiento |
|---|---|
| Publicar cambios | Integrar el Pull Request en `main`; Render despliega automáticamente la API y, si cambió `web/`, el cliente web. |
| Verificar el servicio | `GET /api/salud` debe responder `200` con `"baseDatos": "conectada"`. `GET /api/salud/vivo` solo confirma que el proceso responde. |
| Preparar una demostración | Abrir `/api/salud` y confirmar `"baseDatos": "conectada"`. |
| Consultar registros | Panel de Render → servicio → **Logs**. |
| Reiniciar el servicio | Panel de Render → **Manual Deploy → Restart service**. |
| Revertir un despliegue | Panel de Render → **Events** → **Rollback** sobre un despliegue anterior. |
| Restaurar datos de demostración | `DATABASE_URL="CADENA_DE_NEON" npm run db:seed` desde `backend/`. |
| Consultar la base de datos | Neon → **SQL Editor**, o `DATABASE_URL="CADENA_DE_NEON" npm run db:studio`. |

### 7.1 Monitoreo y servicio activo

Un monitor externo gratuito consulta `GET /api/salud/vivo` cada 10 minutos. Esto mantiene el servicio activo (evita la suspensión por inactividad), detecta caídas y deja un historial de disponibilidad que sirve como evidencia de RNF-06.

1. Crear una cuenta en [cron-job.org](https://cron-job.org).
2. **Create cronjob** con la URL `https://myroutine-api.onrender.com/api/salud/vivo`, ejecución cada 10 minutos y notificación por correo si la respuesta no es exitosa.

Un servicio activo de forma continua consume como máximo 744 horas al mes, dentro de las 750 horas del plan gratuito de Render. La API ofrece dos verificaciones:

| Ruta | Consulta la base de datos | Uso |
|---|---|---|
| `/api/salud/vivo` | No | Health check de Render (cada pocos segundos) y monitor externo |
| `/api/salud` | Sí | Verificación manual antes de una demostración o tras un despliegue |

Render envía su health check cada pocos segundos mientras el servicio está activo. Si esa verificación consultara la base de datos, el cómputo de Neon no se suspendería nunca y consumiría unas 180 horas de cómputo al mes (720 horas × 0,25 CU), por encima de las 100 del plan gratuito. Con `/api/salud/vivo`, Neon solo se activa ante peticiones reales y se suspende tras 5 minutos sin consultas; la primera consulta posterior tarda alrededor de un segundo adicional.

## 8. Seguridad

- Las credenciales (`DATABASE_URL`, `JWT_SECRET`) solo existen como variables de entorno en Render y en los archivos `.env` locales, excluidos del repositorio por `.gitignore`.
- La conexión a Neon exige TLS (`sslmode=require`) y la API se publica únicamente por HTTPS.
- Las contraseñas se almacenan con bcrypt y los tokens JWT expiran según `JWT_EXPIRES_IN`.
- La API aplica encabezados de seguridad HTTP con Helmet, limita el tamaño del cuerpo de las peticiones a 100 KB (`413` si se supera) y marca sus respuestas con `Cache-Control: no-store` para que los datos personales no queden en cachés intermedias.
- Los tokens se firman y se verifican exclusivamente con HS256; se rechaza cualquier token con otro algoritmo, incluido `none`.
- El inicio de sesión ejecuta la comparación bcrypt aunque el correo no exista, de modo que el tiempo de respuesta no permite deducir qué correos están registrados.
- Límites de solicitudes por IP (`express-rate-limit`), con respuesta `429` y encabezados `RateLimit`:

| Alcance | Límite |
|---|---|
| Toda la API, excepto `/salud` y `/salud/vivo` | 300 solicitudes por minuto |
| `POST /auth/login` | 10 intentos fallidos cada 15 minutos (los inicios exitosos no se contabilizan) |
| `POST /auth/registro` | 20 registros por hora |

Los contadores se mantienen en la memoria del proceso, suficiente para una única instancia; con varias instancias se requeriría un almacén compartido como Redis. Con `TRUST_PROXY=true` la IP se toma del primer valor de `X-Forwarded-For`, que el cliente puede alterar: los límites contienen los intentos automatizados comunes, pero no sustituyen a una contraseña robusta. Si se conoce el número exacto de proxies de la plataforma, puede indicarse en `TRUST_PROXY` en lugar de `true`.

- CORS admite cualquier origen (`CORS_ORIGIN=*`). Dado que la autenticación usa el encabezado `Authorization` y no cookies, un sitio externo no puede realizar peticiones autenticadas en nombre del usuario, y la configuración abierta evita bloquear al cliente de escritorio, cuyo origen no es un dominio web.

## 9. Límites de los planes gratuitos

| Límite | Efecto en MyRoutine |
|---|---|
| Render: suspensión tras 15 minutos sin tráfico | Evitada con la verificación periódica de la sección 7.1 |
| Render: 750 horas de instancia al mes | Suficiente para el servicio activo de forma continua (un mes tiene como máximo 744 horas); no deben crearse otros Web Services gratuitos en la misma cuenta. El sitio estático no consume estas horas |
| Neon: 1 GB de almacenamiento | Muy superior al volumen de datos esperado |
| Neon: 100 horas de cómputo (CU-hora) al mes | Suficiente: las verificaciones automáticas usan `/api/salud/vivo` y no activan la base de datos, por lo que el cómputo solo se consume durante el uso real. Si se agota, el cómputo se suspende hasta el mes siguiente sin pérdida de datos |

Valores consultados en diciembre de 2026 en la documentación oficial de [Render](https://render.com/docs/free) y [Neon](https://neon.com/docs/introduction/plans); pueden cambiar.
