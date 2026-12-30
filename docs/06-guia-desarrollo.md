# 06 · Guía de desarrollo local

Procedimiento para ejecutar y probar la API de MyRoutine en un equipo de desarrollo. La instalación de cada cliente se describe en el README de su carpeta: [web](../web/README.md), [escritorio](../escritorio/README.md) y [móvil](../movil/README.md).

## 1. Requisitos

| Herramienta | Versión | Verificación |
|---|---|---|
| Node.js | 20 o superior para la API; 22.13 o superior para el cliente móvil (recomendado 22 LTS) | `node -v` |
| npm | Incluido con Node.js | `npm -v` |
| Git | Cualquier versión reciente | `git --version` |
| PostgreSQL | 15 o superior, **o** Docker Desktop | `psql --version` / `docker --version` |

Node.js se descarga desde [nodejs.org](https://nodejs.org). En Linux también puede instalarse con [nvm](https://github.com/nvm-sh/nvm): `nvm install 22`.

## 2. Base de datos

Se puede usar cualquiera de las dos opciones; ambas crean el usuario `myroutine` con clave `myroutine` y la base de datos `myroutine`.

### Opción A: Docker (recomendada)

Desde la raíz del repositorio:

```bash
docker compose up -d
```

El archivo [`docker-compose.yml`](../docker-compose.yml) levanta PostgreSQL 16 en el puerto 5432 con datos persistentes. Para detenerlo: `docker compose down`.

### Opción B: PostgreSQL instalado en el equipo

1. Instalar PostgreSQL desde [postgresql.org/download](https://www.postgresql.org/download/) (en Ubuntu: `sudo apt install postgresql`).
2. Crear el usuario y la base de datos con el script del repositorio:

   ```bash
   # Linux
   sudo -u postgres psql -f database/scripts/01-crear-bd.sql

   # Windows (desde la consola "SQL Shell" o con psql en el PATH)
   psql -U postgres -f database/scripts/01-crear-bd.sql
   ```

## 3. Configuración de la API

```bash
cd backend
npm install
cp .env.example .env
```

En Windows (PowerShell), el último comando es `Copy-Item .env.example .env`.

El archivo `.env` de ejemplo ya apunta a la base de datos local. Para desarrollo basta con definir un `JWT_SECRET` de al menos 32 caracteres. Las variables se describen en [backend/README.md](../backend/README.md#variables-de-entorno).

## 4. Esquema y datos de demostración

```bash
npm run db:migrate     # aplica las migraciones y genera el cliente de Prisma
npm run db:seed        # crea el usuario de demostración
```

| Usuario de demostración | Valor |
|---|---|
| Correo | `demo@myroutine.com` |
| Contraseña | `MyRoutine2026` |

El usuario de demostración incluye tareas para la fecha actual, una rutina de lunes a viernes y bloques de horario. `npm run db:reset` borra la base de datos y la vuelve a crear con estos datos.

Como alternativa a las migraciones, el esquema y los datos también pueden cargarse con los scripts SQL de [`database/`](../database/README.md).

## 5. Ejecución

```bash
npm run dev
```

La API queda disponible en `http://localhost:3000/api` y se reinicia automáticamente al guardar cambios. Verificación:

```bash
curl http://localhost:3000/api/salud
# {"estado":"ok","servicio":"myroutine-api","baseDatos":"conectada", ...}
```

## 6. Pruebas manuales

| Herramienta | Uso |
|---|---|
| [`backend/requests.http`](../backend/requests.http) | Colección de peticiones lista para ejecutar con la extensión REST Client de VS Code: inicia sesión con el usuario de demostración y reutiliza el token. |
| curl | Ejemplos en [05-api.md](05-api.md#6-ejemplos-con-curl). |
| Prisma Studio | `npm run db:studio` abre una interfaz web para consultar y editar los datos. |

## 7. Pruebas automatizadas

Las pruebas de integración recorren la API completa contra una base de datos real. Para no alterar los datos de desarrollo se usa una base de datos aparte:

```bash
# 1. Crear la base de datos de pruebas (una sola vez)
docker exec -it myroutine-postgres createdb -U myroutine myroutine_test
#   o, con PostgreSQL local: sudo -u postgres createdb -O myroutine myroutine_test

# 2. Crear .env.test a partir de .env y cambiar en DATABASE_URL el nombre de la base por myroutine_test
cp .env .env.test

# 3. Ejecutar las pruebas (las migraciones se aplican automáticamente)
npm test
```

Resultado esperado: `Tests 24 passed (24)`.

| Grupo | Casos verificados |
|---|---|
| Salud y autenticación | Estado del servicio y de la base de datos, verificación de actividad, correo duplicado (409), credenciales incorrectas (401), rutas protegidas sin token (401), perfil sin contraseña |
| Tareas puntuales | Validación de datos (400), prioridad por defecto, completar y devolver a pendiente, edición |
| Rutinas | Tareas de rutina en los días configurados, cumplimiento independiente por fecha, rechazo de fechas fuera de la rutina, progreso diario, eliminación en cascada |
| Horarios | Validación del rango de horas al crear y al editar, CRUD completo |
| Aislamiento | Un usuario no puede consultar ni eliminar recursos de otro (404) |
| Medidas de seguridad | Rechazo de tokens con algoritmo distinto de HS256, respuestas sin caché, cuerpo mayor de 100 KB (413), bloqueo tras intentos fallidos de inicio de sesión (429) |

Los clientes de escritorio y móvil tienen sus propias pruebas, que no requieren la API ni la base de datos:

| Carpeta | Comando | Resultado esperado |
|---|---|---|
| `escritorio/` | `npm install` y `npm test` | 8 pruebas aprobadas |
| `movil/` | `npm install` y `npm test` | 7 pruebas aprobadas |

## 8. Problemas frecuentes

| Síntoma | Causa y solución |
|---|---|
| `Configuración de entorno inválida` al iniciar | Falta una variable en `.env` o `JWT_SECRET` tiene menos de 32 caracteres. |
| `P1001: Can't reach database server` | PostgreSQL no está en ejecución o `DATABASE_URL` no coincide con el usuario, la clave o el puerto. |
| `password authentication failed for user "myroutine"` | La clave de `DATABASE_URL` no coincide con la de `01-crear-bd.sql` o `docker-compose.yml`. |
| `Cannot find module '../generated/prisma/client.js'` | Falta generar el cliente de Prisma: `npm run db:generate`. |
| `permission denied while trying to connect to the docker API at unix:///var/run/docker.sock` (Linux) | El usuario no pertenece al grupo `docker`. Ejecutar `sudo usermod -aG docker $USER` y cerrar e iniciar sesión (o `newgrp docker` en la terminal actual). |
| `sh: prisma: not found` o `tsx: not found` | Faltan las dependencias: ejecutar `npm install` dentro de `backend/`. |
| `cd: backend: No existe el archivo o el directorio` | La terminal no está en la raíz del repositorio; ubicarse en la carpeta `myroutine` antes de ejecutar los comandos. |
| `EADDRINUSE: address already in use :::3000` | Otro proceso usa el puerto 3000; cambiar `PORT` en `.env` o detener el otro proceso. |
| Las fechas "de hoy" no coinciden | Revisar `ZONA_HORARIA` (por defecto `America/Bogota`). |

## 9. Conexión de los clientes en desarrollo

| Cliente | Variable | URL de la API en local |
|---|---|---|
| Web (navegador del mismo equipo) | `VITE_API_URL` | `http://localhost:3000/api` (predeterminada) |
| Escritorio (Electron) | `MYROUTINE_API_URL` | `http://localhost:3000/api` |
| Móvil en emulador de Android | `EXPO_PUBLIC_API_URL` | `http://10.0.2.2:3000/api` |
| Móvil en teléfono físico | `EXPO_PUBLIC_API_URL` | `http://IP_DEL_EQUIPO:3000/api` (misma red Wi-Fi) |

Los clientes de escritorio y móvil usan la API desplegada si no se define la variable. El cliente web también puede usarla (ver [07-despliegue.md](07-despliegue.md)), lo que evita ejecutar el backend en cada equipo.
